
import { GoogleGenAI } from "@google/genai";
import { Transaction } from "../types";

export const getFinancialAdvice = async (transactions: Transaction[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const summary = transactions.slice(0, 50).map(t => ({
    type: t.type,
    amount: t.amount,
    cat: t.category,
    necessary: t.isNecessary
  }));

  const prompt = `
    Based on the following recent transactions (last 50), provide 3 concise, actionable financial tips in Korean.
    Transactions: ${JSON.stringify(summary)}
    
    Focus on:
    1. Reducing unnecessary expenses.
    2. Savings opportunities.
    3. Budgeting trends.
    
    Keep the tone professional yet encouraging.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "AI 조언을 생성할 수 없습니다.";
  } catch (error) {
    console.error('Gemini error:', error);
    return "AI 조언을 가져오는 중에 오류가 발생했습니다.";
  }
};

export const getSajuAdvice = async (birthInfo: { date: string, time: string, gender: string, solar: string }): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    사용자 정보:
    - 생년월일: ${birthInfo.date}
    - 태어난 시간: ${birthInfo.time}
    - 성별: ${birthInfo.gender}
    - 양력/음력: ${birthInfo.solar}

    위 정보를 바탕으로 전통 사주명리학 관점에서 이 사용자의 '재물운'과 '경제적 성향'에 대해 분석해주세요.
    가계부 앱 내의 기능이므로 다음 내용을 포함해 한국어로 답변해주세요:
    1. 타고난 재물운의 특징 (간결하게)
    2. 돈을 모으는 데 도움이 되는 행동이나 방향
    3. 올해 특히 주의해야 할 지출 습관
    
    답변은 신비롭지만 실질적인 도움이 되는 어조로 작성해주세요. 500자 이내로 작성하세요.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "운세를 불러올 수 없습니다.";
  } catch (error) {
    console.error('Gemini Saju error:', error);
    return "운세 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
  }
};
