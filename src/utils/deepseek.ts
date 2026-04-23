/**
 * DeepSeek API 服务封装
 * 基于 Taro.request 调用 DeepSeek Chat API
 */
import Taro from '@tarojs/taro'

const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions'
const DEEPSEEK_API_KEY = 'sk-86b61d2533fd4a859f60dcce46e59e89'

export interface Message {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface ChatResponse {
  success: boolean
  content?: string
  error?: string
}

/**
 * 调用 DeepSeek Chat API
 * @param messages 对话历史消息列表
 * @param systemPrompt 系统提示词（可选）
 */
export async function chatWithDeepSeek(
  messages: Message[],
  systemPrompt: string = '你是一个友善、聪明、有趣的AI助手，擅长聊天、解答问题和提供娱乐内容。请用轻松愉快的语气和用户交流。'
): Promise<ChatResponse> {
  const requestMessages: Message[] = [
    { role: 'system', content: systemPrompt },
    ...messages
  ]

  return new Promise((resolve) => {
    Taro.request({
      url: DEEPSEEK_API_URL,
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      data: {
        model: 'deepseek-chat',
        messages: requestMessages,
        max_tokens: 1024,
        temperature: 0.7,
        stream: false
      },
      success(res) {
        if (res.statusCode === 200 && res.data?.choices?.[0]?.message?.content) {
          resolve({
            success: true,
            content: res.data.choices[0].message.content
          })
        } else {
          resolve({
            success: false,
            error: res.data?.error?.message || `请求失败，状态码: ${res.statusCode}`
          })
        }
      },
      fail(err) {
        resolve({
          success: false,
          error: err.errMsg || '网络请求失败，请检查网络连接'
        })
      }
    })
  })
}
