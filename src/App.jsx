import { useEffect, useMemo, useRef } from 'react'
import Human, { EmitEvent } from 'qt-human';
import { getAuthTokenApi } from './api/modules/human'
import storage from './utils/storage'
import { TOKEN } from './const'
import render from './three/render';
import './App.scss'
import Toolbar from './components/toolbar/Toolbar';

const App = () => {

  const humanRef = useRef()
  const toolbarRef = useRef()
  const recorderRef = useRef({
    // 是否开始录音
    isStart: false,
    // 是否取消发送
    isCancel: false,
    // 发送内容
    message: ''
  })

  const toolbarConfig = useMemo(() => {
    return {
      showText: '',
      inUploadFlow: false,
      showChat: true,
      playUid: ''
    }
  }, [])

  useEffect(() => {
    const ready = (token) => {
      const human = new Human({
        isNotRender: true,
        token,
      })
      humanRef.current = human
      window.human = human
      human.setCharacter(import.meta.env.VITE_CHARACTER_ID, {})
      human.on(EmitEvent.HUMAN_READY, () => {
        console.log('human ready.........')
        const modelInfo = human.getModelInfo()
        console.log('human ready.........modelInfo=', modelInfo)
        if (modelInfo) {
          render(human, modelInfo)
        }
      })
      human.on(EmitEvent.HUMAN_LOAD_PROGRESS, (opt) => {
        console.log('加载进度.........', opt)
      })
    }
    // ready()
    getAuthTokenApi().then(res => {
      const token = res.data
      storage.setItem(TOKEN, token)
      ready(token)
    })
    initEvent()
    return () => {
      removeEvent()
    }
  }, [])

  const conversationIdRef = useRef('')

  const askAIService = (val, role = 'user') => {
    const message = {
      content: val, role, id: Date.now()
    }
    humanRef.current.askStream({ message: [message], conversation_id: conversationIdRef.current, inputs: { max_word: 200 } }, (res) => {
      if (res.code !== 0) {
        console.error(res)
        return
      }
      const { data: msgs } = res
      if (msgs.length > 0) {
        conversationIdRef.current = msgs[0].conversation_id
      }
      console.log('conversation_id....', conversationIdRef.current)
    }).then((result) => {
      console.log('result....', result)
    })
  }

  const onToolbarEvent = (e, data) => {
    console.log('onToolbarEvent....', e, data)
    switch (e) {
      case 'sendMessage':
        askAIService(data)
        break
      case 'touchStart': {
        recorderRef.current.isStart = true
        let msgs = []
        humanRef.current.startVoice2Text((data) => {
          msgs.push(data)
          if (data.mode === '2pass-offline') {
            msgs = msgs.filter(d => d.mode === '2pass-offline')
          }
          if (data.is_final) {
            if (data.text) {
              msgs = [data]
            }
          }
          recorderRef.current.message = msgs.reduce((res, msg) => (res + msg.text), '')
          toolbarRef.current.setRecorderMessage(recorderRef.current.message)

          if (data.is_final && !recorderRef.current.isCancel) {
            askAIService(recorderRef.current.message, { errorMessage: '沒有录音数据' })
          }
        })
        break
      }
      case 'touchEnd':
        humanRef.current.stopVoice2Text()
        recorderRef.current.isCancel = data.isCancel
        recorderRef.current.isStart = false
        break
    }
  }

  const handleContextMenu = (e) => {
    e.preventDefault();
  }

  const handleTouchStart = (e) => {
    if (e.target.nodeName === 'IMG') {
      e.preventDefault();
    }
  }

  const initEvent = () => {
    document.addEventListener('contextmenu', handleContextMenu, false);
    document.addEventListener('touchstart', handleTouchStart, false);
  }

  const removeEvent = () => {
    document.removeEventListener('contextmenu', handleContextMenu, false);
    document.removeEventListener('touchstart', handleTouchStart, false);
  }

  return <>
    <div id="human"></div>
    <Toolbar human={humanRef.current} config={toolbarConfig} ref={toolbarRef} onEvent={onToolbarEvent}></Toolbar>
  </>
}

export default App
