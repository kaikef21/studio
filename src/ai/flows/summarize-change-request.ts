'use server';

/**
 * @fileOverview Summarizes a change request for a specific reviewer, emphasizing impacts relevant to their area.
 *
 * - summarizeChangeRequestForReviewer - A function that summarizes the change request for a reviewer.
 * - SummarizeChangeRequestForReviewerInput - The input type for the summarizeChangeRequestForReviewer function.
 * - SummarizeChangeRequestForReviewerOutput - The return type for the summarizeChangeRequestForReviewer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeChangeRequestForReviewerInputSchema = z.object({
  changeRequestDetails: z
    .string()
    .describe('The full details of the change request, including all descriptions, justifications, and impacted areas.'),
  reviewerArea: z
    .string()
    .describe('The specific area the reviewer is responsible for assessing.'),
});
export type SummarizeChangeRequestForReviewerInput = z.infer<
  typeof SummarizeChangeRequestForReviewerInputSchema
>;

const SummarizeChangeRequestForReviewerOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'A concise summary of the change request, highlighting the impacts most relevant to the reviewer\u2019s area.'
    ),
});
export type SummarizeChangeRequestForReviewerOutput = z.infer<
  typeof SummarizeChangeRequestForReviewerOutputSchema
>;

export async function summarizeChangeRequestForReviewer(
  input: SummarizeChangeRequestForReviewerInput
): Promise<SummarizeChangeRequestForReviewerOutput> {
  return summarizeChangeRequestForReviewerFlow(input);
}

const summarizeChangeRequestForReviewerPrompt = ai.definePrompt({
  name: 'summarizeChangeRequestForReviewerPrompt',
  input: {
    schema: SummarizeChangeRequestForReviewerInputSchema,
  },
  output: {
    schema: SummarizeChangeRequestForReviewerOutputSchema,
  },
  prompt: `You are an AI assistant specialized in summarizing change requests for reviewers.

  Given the details of a change request and the area of a specific reviewer, your task is to generate a concise summary that highlights the impacts most relevant to that reviewer's area. The summary should enable the reviewer to quickly understand the key aspects of the change request and streamline their review process.

  Change Request Details: {{{changeRequestDetails}}}

  Reviewer Area: {{{reviewerArea}}}

  Summary:`,
});

const summarizeChangeRequestForReviewerFlow = ai.defineFlow(
  {
    name: 'summarizeChangeRequestForReviewerFlow',
    inputSchema: SummarizeChangeRequestForReviewerInputSchema,
    outputSchema: SummarizeChangeRequestForReviewerOutputSchema,
  },
  async input => {
    const {output} = await summarizeChangeRequestForReviewerPrompt(input);
    return output!;
  }
);
