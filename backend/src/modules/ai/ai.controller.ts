import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../prisma/client';

// Schema validation for AI generation requests
const aiPromptSchema = z.object({
  prompt: z.string().min(1),
  systemPrompt: z.string().optional(),
  provider: z.enum(['openai', 'gemini', 'claude']).default('gemini'),
  temperature: z.number().min(0).max(2).optional().default(0.7),
  maxTokens: z.number().min(1).max(4000).optional().default(1000),
});

/**
 * Handles AI generation prompts by routing to selected provider templates.
 * Enforces API Key resolution and logs token usage indicators.
 */
export async function generateText(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = aiPromptSchema.parse(req.body);
    const { tenantId, user } = req;

    console.log(`🤖 AI Request from Tenant ${tenantId}: Using ${data.provider}`);

    let reply = '';
    let tokensUsed = 0;

    switch (data.provider) {
      case 'openai':
        // Mocking OpenAI integration:
        // const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        // const completion = await openai.chat.completions.create({ ... })
        if (!process.env.OPENAI_API_KEY) {
          res.status(400).json({ status: 'error', message: 'OpenAI API key is not configured' });
          return;
        }
        reply = `[OpenAI Template Reply] for: "${data.prompt}"`;
        tokensUsed = Math.round(data.prompt.length / 4) + 120;
        break;

      case 'claude':
        // Mocking Anthropic Claude integration:
        // const anthropic = new Anthropic({ apiKey: process.env.CLAUDE_API_KEY });
        if (!process.env.CLAUDE_API_KEY) {
          res.status(400).json({ status: 'error', message: 'Claude API key is not configured' });
          return;
        }
        reply = `[Claude Template Reply] for: "${data.prompt}"`;
        tokensUsed = Math.round(data.prompt.length / 4) + 140;
        break;

      case 'gemini':
      default:
        // Mocking Google Gemini integration:
        // const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        if (!process.env.GEMINI_API_KEY) {
          res.status(400).json({ status: 'error', message: 'Gemini API key is not configured' });
          return;
        }
        reply = `[Gemini Template Reply] for: "${data.prompt}"`;
        tokensUsed = Math.round(data.prompt.length / 4) + 90;
        break;
    }

    // Log the AI activity and estimated token consumption
    await prisma.activityLog.create({
      data: {
        action: 'ai.generate',
        description: `Generated text response using provider: ${data.provider}. Estimated tokens used: ${tokensUsed}`,
        tenantId,
        userId: user?.id,
      },
    });

    res.status(200).json({
      status: 'success',
      provider: data.provider,
      data: {
        text: reply,
        tokensUsed,
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ status: 'error', message: 'Validation error', errors: error.errors });
    } else {
      next(error);
    }
  }
}
