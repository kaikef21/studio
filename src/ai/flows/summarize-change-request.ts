'use server';

/**
 * @fileOverview Resume uma solicitação de mudança para um revisor específico, enfatizando os impactos relevantes para sua área.
 *
 * - summarizeChangeRequestForReviewer - Uma função que resume a solicitação de mudança para um revisor.
 * - SummarizeChangeRequestForReviewerInput - O tipo de entrada para a função summarizeChangeRequestForReviewer.
 * - SummarizeChangeRequestForReviewerOutput - O tipo de retorno para a função summarizeChangeRequestForReviewer.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeChangeRequestForReviewerInputSchema = z.object({
  changeRequestDetails: z
    .string()
    .describe('Os detalhes completos da solicitação de mudança, incluindo todas as descrições, justificativas e áreas impactadas.'),
  reviewerArea: z
    .string()
    .describe('A área específica que o revisor é responsável por avaliar.'),
});
export type SummarizeChangeRequestForReviewerInput = z.infer<
  typeof SummarizeChangeRequestForReviewerInputSchema
>;

const SummarizeChangeRequestForReviewerOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'Um resumo conciso da solicitação de mudança, destacando os impactos mais relevantes para a área do revisor.'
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
  prompt: `Você é um assistente de IA especializado em resumir solicitações de mudança para revisores.

  Dados os detalhes de uma solicitação de mudança e a área de um revisor específico, sua tarefa é gerar um resumo conciso que destaque os impactos mais relevantes para a área desse revisor. O resumo deve permitir que o revisor entenda rapidamente os aspectos-chave da solicitação de mudança e otimize seu processo de revisão.

  Detalhes da Solicitação de Mudança: {{{changeRequestDetails}}}

  Área do Revisor: {{{reviewerArea}}}

  Resumo:`,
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
