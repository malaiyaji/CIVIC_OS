import { IssueType, PriorityLevel } from '../types';

export interface AnalyzeResult {
  type: IssueType;
  description: string;
  priority: PriorityLevel;
  isFallback?: boolean;
  isValidIssue?: boolean;
  rejectionReason?: string;
}

export interface VerifyResult {
  isCompleted: boolean;
  notes: string;
  isFallback?: boolean;
}

/**
 * Sends a citizen complaint photo to the server-side Gemini proxy to analyze the infrastructure issue,
 * classify it (Electricity, Sewage, Infra, Water, Other), and evaluate its priority.
 * 
 * @param base64Image Complete base64 string representing the photo evidence.
 * @param mimeType The file mime type (e.g. image/jpeg, image/png).
 */
export async function analyzeIssueImage(base64Image: string, mimeType: string): Promise<AnalyzeResult> {
  const response = await fetch('/api/analyze-issue', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ image: base64Image, mimeType })
  });

  const result = await response.json();
  if (result.success && result.data) {
    return result.data as AnalyzeResult;
  } else {
    throw new Error(result.error || "An error occurred during image assessment. Please verify your connection.");
  }
}

/**
 * Sends a field repair completion photo to the server-side Gemini proxy to verify
 * whether the reported issue has been successfully resolved.
 * 
 * Under the hood, this uses a robust system prompt that specifically looks for:
 * 1. Structural Evidence: physical indicators of quality restoration (e.g., fresh patching, replaced parts).
 * 2. Object Labels & Safety: completion signs, newly affixed municipal codes, and removal of hazards.
 * 3. Scene Context: checking if the surrounding area is cleaned and that original defects are fully resolved.
 * 
 * @param base64Image Complete base64 string representing the post-repair evidence.
 * @param mimeType The file mime type (e.g. image/jpeg, image/png).
 * @param issueDescription Original problem details to compare against.
 */
export async function verifyRepairImage(
  base64Image: string,
  mimeType: string,
  issueDescription: string
): Promise<VerifyResult> {
  const response = await fetch('/api/verify-repair', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      image: base64Image,
      mimeType,
      issueDescription
    })
  });

  const result = await response.json();
  if (result.success && result.data) {
    return result.data as VerifyResult;
  } else {
    throw new Error(result.error || "An error occurred during post-repair visual verification.");
  }
}
