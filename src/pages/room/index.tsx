import { View, Text, Image, Input, ScrollView, Button } from '@tarojs/components'
import { useState, useEffect, useRef } from 'react'
import Taro from '@tarojs/taro'
import { io, Socket } from 'socket.io-client'
import './index.less'

interface Message {
  id: number
  content: string
  time: string
  isSelf: boolean
  avatar: string
}

interface User {
  id: number
  nickname: string
  avatar: string
}

export default function ChatRoom() {
  const [messageList, setMessageList] = useState<Message[]>([])
  const [inputText, setInputText] = useState('')
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const scrollRef = useRef<any>(null)
  
  const params = Taro.getCurrentInstance()?.router?.params || {}
  const currentUser: User = Taro.getStorageSync<User>('currentUser') || { id: 1, nickname: '我', avatar: '/upload/1.png' }
  const toUserId = params?.toUserId || ''
  const toNickname = params?.nickname || ''
  const toAvatar = params?.avatar || ''

  useEffect(() => {
    Taro.setNavigationBarTitle({ title: toNickname })
    
    if (process.env.TARO_ENV === 'h5') {
      connectWithSocketIO()
    } else {
      connectWithNativeWebSocket()
    }
    
    loadHistory()

    return () => {
      if (process.env.TARO_ENV === 'h5') {
        socket?.close()
      } else {
        Taro.closeSocket()
      }
    }
  }, [])

  const connectWithSocketIO = () => {
    const newSocket: Socket = io('http://localhost:3000', {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5
    })

    newSocket.on('connect', () => {
      setIsConnected(true)
      newSocket.emit('userOnline', String(currentUser.id))
    })

    newSocket.on('disconnect', () => {
      setIsConnected(false)
    })

    newSocket.on('receiveMessage', (data: any) => {
      if (String(data.from) === String(toUserId)) {
        setMessageList(prev => [...prev, {
          id: Date.now(),
          content: data.content,
          time: new Date().toLocaleTimeString().substring(0, 5),
          isSelf: false,
          avatar: toAvatar
        }])
      }
    })

    setSocket(newSocket)
  }

  const connectWithNativeWebSocket = () => {
    Taro.connectSocket({
      url: 'ws://localhost:3000/socket.io/?EIO=4&transport=websocket',
      success: () => {
        console.log('WebSocket 连接请求已发送')
      },
      fail: (err) => {
        console.error('WebSocket 连接失败:', err)
      }
    })

    Taro.onSocketOpen(() => {
      console.log('WebSocket 已连接')
      setIsConnected(true)
      emitNative('userOnline', String(currentUser.id))
    })

    Taro.onSocketClose(() => {
      console.log('WebSocket 已关闭')
      setIsConnected(false)
    })

    Taro.onSocketError((err) => {
      console.error('WebSocket 错误:', err)
      setIsConnected(false)
    })

    Taro.onSocketMessage((res) => {
      try {
        const data = res.data as string
        
        if (data.startsWith('42')) {
          const jsonStr = data.substring(2)
          const [eventName, payload] = JSON.parse(jsonStr)
          
          if (eventName === 'receiveMessage') {
            if (String(payload.from) === String(toUserId)) {
              setMessageList(prev => [...prev, {
                id: Date.now(),
                content: payload.content,
                time: new Date().toLocaleTimeString().substring(0, 5),
                isSelf: false,
                avatar: toAvatar
              }])
              Taro.vibrateShort()
            }
          }
        }
      } catch (e) {
        console.log('解析消息失败', e)
      }
    })
  }

  const emitNative = (event: string, data: any) => {
    if (!isConnected) return
    const packet = JSON.stringify([event, data])
    Taro.sendSocketMessage({
      data: '42' + packet
    })
  }

  useEffect(() => {
    setTimeout(() => {
      scrollRef.current?.scrollToOffset?.({ offset: 99999, animated: true })
    }, 100)
  }, [messageList])

  const loadHistory = async () => {
    try {
      const res = await Taro.request({
        url: `http://localhost:3000/chat/message/${currentUser.id}/${toUserId}`,
        method: 'GET'
      })
      if (res.data.code === 200) {
        const list: Message[] = res.data.data.map((msg: any) => ({
          id: msg.id,
          content: msg.content,
          time: new Date(msg.create_time).toLocaleTimeString().substring(0, 5),
          isSelf: String(msg.from_uid) === String(currentUser.id),
          avatar: String(msg.from_uid) === String(currentUser.id) 
            ? currentUser.avatar 
            : toAvatar
        }))
        setMessageList(list)
      }
    } catch (e) {
      console.log('加载历史失败', e)
    }
  }

  const sendMessage = () => {
    if (!inputText.trim()) return
    if (!isConnected) {
      Taro.showToast({ title: '连接中...', icon: 'none' })
      return
    }

    const messageData = {
      from: currentUser.id,
      to: toUserId,
      content: inputText,
      fromAvatar: currentUser.avatar,
      fromNickname: currentUser.nickname
    }

    setMessageList(prev => [...prev, {
      id: Date.now(),
      content: inputText,
      time: new Date().toLocaleTimeString().substring(0, 5),
      isSelf: true,
      avatar: currentUser.avatar
    }])

    if (process.env.TARO_ENV === 'h5') {
      socket?.emit('sendMessage', messageData)
    } else {
      emitNative('sendMessage', messageData)
    }

    setInputText('')
  }

  return (
    <View className='chat-room'>
      <ScrollView className='message-list' scrollY ref={scrollRef}>
        <View className='time-tip'>
          <Text>今天</Text>
        </View>

        {messageList.map((msg) => (
          <View
            key={msg.id}
            className={`message-item ${msg.isSelf ? 'self' : 'other'}`}
          >
            <Image className='avatar' src={msg.avatar} mode='aspectFill' />
            <View className='bubble-wrap'>
              <View className='bubble-arrow'></View>
              <View className='bubble'>
                <Text className='msg-text'>{msg.content}</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      <View className='input-bar'>
        <Input
          className='input'
          placeholder='输入消息'
          value={inputText}
          onInput={(e) => setInputText(e.detail.value)}
          onConfirm={sendMessage}
          confirmType='send'
          adjustPosition
        />
        <Button 
          className={`send-btn ${inputText.trim() ? 'active' : ''}`} 
          onClick={sendMessage}
          disabled={!inputText.trim()}
        >
          发送
        </Button>
      </View>
    </View>
  )
}
