interface Answer {
  id: number
  answer: string
}

interface Question {
  id: string
  text: string
  answers?: Answer[]
}

interface ScanSheetResponse {
  question_id: number
  document_id: number
  question: string
  answer: string
}

export const processScanSheetResponses = (responses: ScanSheetResponse[]): Question[] => {
  if (!Array.isArray(responses)) return []

  const questionMap = new Map<string, Question>()

  responses.forEach((response) => {
    const existingQuestion = questionMap.get(response.question)
    if (existingQuestion) {
      existingQuestion.answers = existingQuestion.answers || []
      existingQuestion.answers.push({
        id: response.document_id,
        answer: response.answer
      })
    } else {
      questionMap.set(response.question, {
        id: response.question_id.toString(),
        text: response.question,
        answers: [
          {
            id: response.document_id,
            answer: response.answer
          }
        ]
      })
    }
  })

  return Array.from(questionMap.values())
}

export type { Question, Answer, ScanSheetResponse }
