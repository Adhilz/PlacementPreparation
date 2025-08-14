import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { generateQuestions, generateDiscussionTopic } from "./services/openai";
import { insertQuestionSchema, insertTestSessionSchema, insertDiscussionMessageSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Question routes
  app.get('/api/questions', isAuthenticated, async (req: any, res) => {
    try {
      const { category, limit } = req.query;
      const questions = await storage.getQuestions(
        category as string,
        limit ? parseInt(limit as string) : undefined
      );
      res.json(questions);
    } catch (error) {
      console.error("Error fetching questions:", error);
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  app.post('/api/questions/generate', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { category, difficulty, count } = req.body;
      const generatedQuestions = await generateQuestions(category, difficulty, count);
      
      const questions = [];
      for (const q of generatedQuestions) {
        const question = await storage.createQuestion({
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          category: q.category,
          difficulty: q.difficulty,
          createdBy: req.user.claims.sub,
          isAiGenerated: true,
        });
        questions.push(question);
      }
      
      res.json(questions);
    } catch (error) {
      console.error("Error generating questions:", error);
      res.status(500).json({ message: "Failed to generate questions" });
    }
  });

  app.post('/api/questions', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const questionData = insertQuestionSchema.parse({
        ...req.body,
        createdBy: req.user.claims.sub,
      });
      
      const question = await storage.createQuestion(questionData);
      res.json(question);
    } catch (error) {
      console.error("Error creating question:", error);
      res.status(500).json({ message: "Failed to create question" });
    }
  });

  // Test session routes
  app.post('/api/test-sessions', isAuthenticated, async (req: any, res) => {
    try {
      const sessionData = insertTestSessionSchema.parse({
        ...req.body,
        userId: req.user.claims.sub,
      });
      
      const session = await storage.createTestSession(sessionData);
      res.json(session);
    } catch (error) {
      console.error("Error creating test session:", error);
      res.status(500).json({ message: "Failed to create test session" });
    }
  });

  app.put('/api/test-sessions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const session = await storage.getTestSession(id);
      
      if (!session || session.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Test session not found" });
      }
      
      const updatedSession = await storage.updateTestSession(id, req.body);
      res.json(updatedSession);
    } catch (error) {
      console.error("Error updating test session:", error);
      res.status(500).json({ message: "Failed to update test session" });
    }
  });

  app.get('/api/test-sessions', isAuthenticated, async (req: any, res) => {
    try {
      const sessions = await storage.getUserTestSessions(req.user.claims.sub);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching test sessions:", error);
      res.status(500).json({ message: "Failed to fetch test sessions" });
    }
  });

  // Discussion routes
  app.get('/api/discussions/active-topic', isAuthenticated, async (req, res) => {
    try {
      const topic = await storage.getActiveDiscussionTopic();
      res.json(topic);
    } catch (error) {
      console.error("Error fetching active topic:", error);
      res.status(500).json({ message: "Failed to fetch active topic" });
    }
  });

  app.post('/api/discussions/topics', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { topic, description } = await generateDiscussionTopic();
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 2); // 2 hours from now
      
      const newTopic = await storage.createDiscussionTopic({
        topic,
        description,
        createdBy: req.user.claims.sub,
        isAiGenerated: true,
        expiresAt,
      });
      
      res.json(newTopic);
    } catch (error) {
      console.error("Error creating discussion topic:", error);
      res.status(500).json({ message: "Failed to create discussion topic" });
    }
  });

  app.get('/api/discussions/:topicId/messages', isAuthenticated, async (req, res) => {
    try {
      const { topicId } = req.params;
      const messages = await storage.getDiscussionMessages(topicId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/discussions/:topicId/messages', isAuthenticated, async (req: any, res) => {
    try {
      const { topicId } = req.params;
      const messageData = insertDiscussionMessageSchema.parse({
        topicId,
        userId: req.user.claims.sub,
        message: req.body.message,
      });
      
      const message = await storage.createDiscussionMessage(messageData);
      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  // Coding challenge routes
  app.get('/api/challenges/current', isAuthenticated, async (req, res) => {
    try {
      const challenge = await storage.getCurrentWeekChallenge();
      res.json(challenge);
    } catch (error) {
      console.error("Error fetching current challenge:", error);
      res.status(500).json({ message: "Failed to fetch current challenge" });
    }
  });

  app.get('/api/challenges/:id/leaderboard', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const leaderboard = await storage.getChallengeLeaderboard(id);
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  app.post('/api/challenges/:id/submit', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { isAccepted } = req.body;
      
      const submission = await storage.submitChallenge({
        challengeId: id,
        userId: req.user.claims.sub,
        isAccepted,
        points: isAccepted ? 100 : 0, // Simple scoring system
      });
      
      res.json(submission);
    } catch (error) {
      console.error("Error submitting challenge:", error);
      res.status(500).json({ message: "Failed to submit challenge" });
    }
  });

  // Analytics routes
  app.get('/api/analytics/user-stats', isAuthenticated, async (req: any, res) => {
    try {
      const stats = await storage.getUserStats(req.user.claims.sub);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  // Admin routes
  app.get('/api/admin/users', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      // This would need additional storage methods for full admin functionality
      res.json({ message: "Admin functionality coming soon" });
    } catch (error) {
      console.error("Error in admin route:", error);
      res.status(500).json({ message: "Failed to fetch admin data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
