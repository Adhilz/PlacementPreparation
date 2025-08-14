import {
  users,
  questions,
  testSessions,
  discussionTopics,
  discussionMessages,
  codingChallenges,
  challengeSubmissions,
  type User,
  type UpsertUser,
  type Question,
  type InsertQuestion,
  type TestSession,
  type InsertTestSession,
  type DiscussionTopic,
  type InsertDiscussionTopic,
  type DiscussionMessage,
  type InsertDiscussionMessage,
  type CodingChallenge,
  type InsertCodingChallenge,
  type ChallengeSubmission,
  type InsertChallengeSubmission,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sql, count } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Question operations
  getQuestions(category?: string, limit?: number): Promise<Question[]>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  updateQuestion(id: string, question: Partial<InsertQuestion>): Promise<Question>;
  deleteQuestion(id: string): Promise<void>;
  
  // Test session operations
  createTestSession(session: InsertTestSession): Promise<TestSession>;
  updateTestSession(id: string, session: Partial<InsertTestSession>): Promise<TestSession>;
  getUserTestSessions(userId: string): Promise<TestSession[]>;
  getTestSession(id: string): Promise<TestSession | undefined>;
  
  // Discussion operations
  getActiveDiscussionTopic(): Promise<DiscussionTopic | undefined>;
  createDiscussionTopic(topic: InsertDiscussionTopic): Promise<DiscussionTopic>;
  getDiscussionMessages(topicId: string): Promise<(DiscussionMessage & { user: User })[]>;
  createDiscussionMessage(message: InsertDiscussionMessage): Promise<DiscussionMessage>;
  
  // Coding challenge operations
  getCurrentWeekChallenge(): Promise<CodingChallenge | undefined>;
  createCodingChallenge(challenge: InsertCodingChallenge): Promise<CodingChallenge>;
  submitChallenge(submission: InsertChallengeSubmission): Promise<ChallengeSubmission>;
  getChallengeLeaderboard(challengeId: string): Promise<(ChallengeSubmission & { user: User })[]>;
  getUserChallengeSubmissions(userId: string): Promise<ChallengeSubmission[]>;
  
  // Analytics
  getUserStats(userId: string): Promise<{
    testsCompleted: number;
    averageScore: number;
    gdParticipated: number;
    challengesCompleted: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getQuestions(category?: string, limit?: number): Promise<Question[]> {
    let query = db.select().from(questions);
    
    if (category) {
      query = query.where(eq(questions.category, category as any));
    }
    
    if (limit) {
      query = query.limit(limit);
    }
    
    return query.orderBy(sql`RANDOM()`);
  }

  async createQuestion(question: InsertQuestion): Promise<Question> {
    const [newQuestion] = await db.insert(questions).values(question).returning();
    return newQuestion;
  }

  async updateQuestion(id: string, question: Partial<InsertQuestion>): Promise<Question> {
    const [updatedQuestion] = await db
      .update(questions)
      .set(question)
      .where(eq(questions.id, id))
      .returning();
    return updatedQuestion;
  }

  async deleteQuestion(id: string): Promise<void> {
    await db.delete(questions).where(eq(questions.id, id));
  }

  async createTestSession(session: InsertTestSession): Promise<TestSession> {
    const [newSession] = await db.insert(testSessions).values(session).returning();
    return newSession;
  }

  async updateTestSession(id: string, session: Partial<InsertTestSession>): Promise<TestSession> {
    const [updatedSession] = await db
      .update(testSessions)
      .set(session)
      .where(eq(testSessions.id, id))
      .returning();
    return updatedSession;
  }

  async getUserTestSessions(userId: string): Promise<TestSession[]> {
    return db
      .select()
      .from(testSessions)
      .where(eq(testSessions.userId, userId))
      .orderBy(desc(testSessions.startedAt));
  }

  async getTestSession(id: string): Promise<TestSession | undefined> {
    const [session] = await db.select().from(testSessions).where(eq(testSessions.id, id));
    return session;
  }

  async getActiveDiscussionTopic(): Promise<DiscussionTopic | undefined> {
    const [topic] = await db
      .select()
      .from(discussionTopics)
      .where(
        and(
          eq(discussionTopics.isActive, true),
          gte(discussionTopics.expiresAt, new Date())
        )
      )
      .orderBy(desc(discussionTopics.createdAt))
      .limit(1);
    return topic;
  }

  async createDiscussionTopic(topic: InsertDiscussionTopic): Promise<DiscussionTopic> {
    const [newTopic] = await db.insert(discussionTopics).values(topic).returning();
    return newTopic;
  }

  async getDiscussionMessages(topicId: string): Promise<(DiscussionMessage & { user: User })[]> {
    const results = await db
      .select({
        id: discussionMessages.id,
        topicId: discussionMessages.topicId,
        userId: discussionMessages.userId,
        message: discussionMessages.message,
        createdAt: discussionMessages.createdAt,
        user: users,
      })
      .from(discussionMessages)
      .innerJoin(users, eq(discussionMessages.userId, users.id))
      .where(eq(discussionMessages.topicId, topicId))
      .orderBy(discussionMessages.createdAt);
    
    return results as (DiscussionMessage & { user: User })[];
  }

  async createDiscussionMessage(message: InsertDiscussionMessage): Promise<DiscussionMessage> {
    const [newMessage] = await db.insert(discussionMessages).values(message).returning();
    return newMessage;
  }

  async getCurrentWeekChallenge(): Promise<CodingChallenge | undefined> {
    const now = new Date();
    const [challenge] = await db
      .select()
      .from(codingChallenges)
      .where(
        and(
          eq(codingChallenges.isActive, true),
          lte(codingChallenges.weekStartDate, now),
          gte(codingChallenges.weekEndDate, now)
        )
      )
      .limit(1);
    return challenge;
  }

  async createCodingChallenge(challenge: InsertCodingChallenge): Promise<CodingChallenge> {
    const [newChallenge] = await db.insert(codingChallenges).values(challenge).returning();
    return newChallenge;
  }

  async submitChallenge(submission: InsertChallengeSubmission): Promise<ChallengeSubmission> {
    const [newSubmission] = await db.insert(challengeSubmissions).values(submission).returning();
    return newSubmission;
  }

  async getChallengeLeaderboard(challengeId: string): Promise<(ChallengeSubmission & { user: User })[]> {
    const results = await db
      .select({
        id: challengeSubmissions.id,
        challengeId: challengeSubmissions.challengeId,
        userId: challengeSubmissions.userId,
        isAccepted: challengeSubmissions.isAccepted,
        points: challengeSubmissions.points,
        submittedAt: challengeSubmissions.submittedAt,
        user: users,
      })
      .from(challengeSubmissions)
      .innerJoin(users, eq(challengeSubmissions.userId, users.id))
      .where(eq(challengeSubmissions.challengeId, challengeId))
      .orderBy(desc(challengeSubmissions.points), challengeSubmissions.submittedAt);
    
    return results as (ChallengeSubmission & { user: User })[];
  }

  async getUserChallengeSubmissions(userId: string): Promise<ChallengeSubmission[]> {
    return db
      .select()
      .from(challengeSubmissions)
      .where(eq(challengeSubmissions.userId, userId))
      .orderBy(desc(challengeSubmissions.submittedAt));
  }

  async getUserStats(userId: string): Promise<{
    testsCompleted: number;
    averageScore: number;
    gdParticipated: number;
    challengesCompleted: number;
  }> {
    const [testStats] = await db
      .select({
        testsCompleted: count(),
        averageScore: sql<number>`AVG(${testSessions.score})::int`,
      })
      .from(testSessions)
      .where(and(eq(testSessions.userId, userId), eq(testSessions.isCompleted, true)));

    const [gdStats] = await db
      .select({
        gdParticipated: sql<number>`COUNT(DISTINCT ${discussionMessages.topicId})::int`,
      })
      .from(discussionMessages)
      .where(eq(discussionMessages.userId, userId));

    const [challengeStats] = await db
      .select({
        challengesCompleted: count(),
      })
      .from(challengeSubmissions)
      .where(eq(challengeSubmissions.userId, userId));

    return {
      testsCompleted: testStats?.testsCompleted || 0,
      averageScore: testStats?.averageScore || 0,
      gdParticipated: gdStats?.gdParticipated || 0,
      challengesCompleted: challengeStats?.challengesCompleted || 0,
    };
  }
}

export const storage = new DatabaseStorage();
