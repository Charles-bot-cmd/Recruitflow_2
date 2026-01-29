
import { GoogleGenAI, Type } from "@google/genai";
import { AIEvaluation } from "../types";

export class ScreeningService {
  /**
   * Talent Screening Orchestration
   * Evaluates a candidate against specific campaign requirements.
   */
  static async screenCandidate(
    resumeText: string,
    jobDescription: string,
    requirementsList: string[]
  ): Promise<AIEvaluation> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const requirementsText = requirementsList.map((r, i) => `${i + 1}. ${r}`).join('\n');

    const systemInstruction = `You are a Senior Talent Evaluation Architect. 
    Your task is to compare candidate resume data against specific campaign requirements.
    
    RULES:
    - NO hallucinations. Only use provided data.
    - Deterministic scoring logic: score correlates directly with requirement match.
    - "status" MUST be exactly "qualified" or "unqualified".
    - "summary" MUST be strictly between 85 and 100 words. It is for a quick recruiter overview.
    - "report" MUST be strictly between 150 and 200 words. It is a detailed justification for audit purposes.
    - Return ONLY valid JSON.`;

    const prompt = `
      CAMPAIGN REQUIREMENTS:
      ${requirementsText}
      
      JOB DESCRIPTION:
      ${jobDescription}
      
      CANDIDATE RESUME:
      ${resumeText}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            status: { type: Type.STRING },
            summary: { type: Type.STRING },
            report: { type: Type.STRING }
          },
          required: ["score", "status", "summary", "report"]
        }
      }
    });

    try {
      const result = JSON.parse(response.text || "{}");
      return result as AIEvaluation;
    } catch (e) {
      console.error("Talent Screening orchestration failed:", e);
      throw new Error("Deterministic Talent Evaluation failed.");
    }
  }

  /**
   * AI-Generated Message Support
   * Drafts messages based on recruiter templates and candidate context.
   */
  static async draftMessage(
    template: { subject: string; body: string },
    candidateName: string,
    campaignTitle: string,
    context: string
  ): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
      Draft a professional message:
      Subject: ${template.subject}
      Body: ${template.body}
      
      REPLACE VARIABLES:
      {name} -> ${candidateName}
      {campaign} -> ${campaignTitle}
      
      CONTEXT:
      ${context}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional hiring coordinator. Draft high-impact messages."
      }
    });

    return response.text || "";
  }

  /**
   * Candidate Outreach Assistant
   * Generates follow-up messages from the candidate to the recruiter.
   */
  static async draftCandidateFollowup(
    candidateName: string,
    campaignTitle: string,
    status: string,
    companyName: string
  ): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
      Write a professional follow-up email from a candidate named ${candidateName} 
      applying for the "${campaignTitle}" position at ${companyName}.
      
      CURRENT STATUS: ${status}
      
      OBJECTIVE: Express continued interest, ask for a timeline update if appropriate, and maintain a professional, high-value tone.
      Return the full email text with Subject and Body.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: "You are a career coach helping a top-tier candidate write a follow-up email. Use professional, confident language."
      }
    });

    return response.text || "";
  }
}
