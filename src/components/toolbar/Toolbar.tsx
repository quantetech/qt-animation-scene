import { useEffect, useMemo, useRef, useState, useImperativeHandle, forwardRef, useCallback } from "react"
import './tookbar.scss'
import Button from "@/components/button/Button"
import gsap from "gsap"
import useLongPress from '@/hooks/useLongPress'
import classnames from "classnames";
// import Recorder from "@/components/recorder/Recorder"
// import EventBus from "@/utils/EventBus"
import { debounce } from 'lodash'
import Human from "qt-human"
import Siriwave from "react-siriwave"


type ToolbarStateType = {
  // 模式，默认语音输入
  mode: 'keyboard' | 'microphone' | 'more';
  // 是否显示更多功能
  showMore: boolean;
  // 文本输入内容
  inputValue: string;
  // 是否打开要求好友弹窗
  openInviteModal: boolean;
  // 换装
  openLookModal: boolean;
}
// type ToolbarRecord = { type: 'keyboard' | 'microphone' | 'more', name: string, icon: string }
// type MoreRecord = { type: 'feedback' | 'takePhotos' | 'document' | 'changeMode' | 'invite' | 'changelook', name: string, icon: string, disabled?: boolean}

export type QtToolbarEvent = 'touchStart' | 'touchEnd' | 'sendMessage' | 'click' | 'changeMode' | 'takePhotos' | 'stopPlay'
export interface ToolbarInstance {  
  setRecorderMessage: (msg: string) => void;  
}

type ToolbarConfigType = {
  // 是否显示文本
  showText?: boolean;
  // 是否在上传图片流程中
  inUploadFlow?: boolean;
  // 是否显示会话内容
  showChat?: boolean;
  // 当前播放的uid
  playUid?: string;
}
type ToolbarProps = {
  human: Human | null
  onEvent: (event: QtToolbarEvent, data?: any) => void;
  config: ToolbarConfigType
}

const Toolbar = (props: ToolbarProps, ref: any) => {
  const {
    onEvent = () => {},
    config = {}
  } = props

  const inputRef = useRef<HTMLInputElement>(null)

  const [state, setState] = useState<ToolbarStateType>({
    mode: 'microphone',
    showMore: false,
    inputValue: '',
    openInviteModal: false,
    openLookModal: false
  })
  const dataRef = useRef<any>({
    inputValue: '',
    playUid: ''
  })

  const [recorderMessage, setRecorderMessage] = useState('')

  const { event: docEvent, longPressTriggered, isCancel } = useLongPress(() => {
    setRecorderMessage('')
    onEvent('touchStart')
  }, () => {
    // onEvent('touchEnd')
    onEvent('touchEnd', { isCancel })
  });

  useImperativeHandle(ref, () => {
    return {
      setRecorderMessage(msg: string) {
        setRecorderMessage(msg)
      }
    };
  }, []);

  useEffect(() => {
    dataRef.current = {
      inputValue: state.inputValue || '',
      playUid: config.playUid || ''
    }
  }, [state.inputValue, config.playUid])

  const handleBtn = (mode: ToolbarStateType['mode']) => {
    if (mode === 'more') {
      // 显示更多功能
      setState(prev => ({...prev, showMore: !prev.showMore, mode: 'keyboard' }))
      return
    }
    setState(prev => ({...prev, mode }))
    onEvent('click', { mode })
    if (mode === 'keyboard') {
      showOperate(dataRef.current.inputValue, dataRef.current.playUid)
    }
  }

  const onInput = (e: any) => {
    setState(prev => ({ ...prev, inputValue: e.target.value }))
    showOperate(e.target.value, dataRef.current.playUid)
  }

  useEffect(() => {
    showOperate(dataRef.current.inputValue, config.playUid)
  }, [config.playUid])

  const showOperate = useCallback(debounce((inputValue, playUid) => {
    function px2rem(px) {
      var rootValue =  25.875
      return `${px / rootValue}rem`
    }
    if (playUid) {
      gsap.to(".stop-btn", { width: `${px2rem(40)}`, duration: 0.3, opacity: 1, ease: "back.out" });
      gsap.to(".send-btn", { width: "0", opacity: 0, duration: 0.1, ease: "circ.out" });
      return
    }
    gsap.to(".stop-btn", { width: "0", opacity: 0, duration: 0.1, ease: "circ.out" });
    if (inputValue) {
      gsap.to(".send-btn", { width: `${px2rem(40)}`, duration: 0.3, opacity: 1, ease: "back.out" });
    } else {
      gsap.to(".send-btn", { width: "0", opacity: 0, duration: 0.1, ease: "circ.out" });
    }
  }, 200), [])

  const handleKeyDown = (event: any) => {
    if (event.key === 'Enter') {  
      handleSend()
    }  
  }

  const handleSend = useCallback(() => {
    const value = state.inputValue
    if (value) {
      setState(prev => ({...prev, inputValue: '' }))
      onEvent('sendMessage', value)
      showOperate('', dataRef.current.playUid)
    }
  }, [state.inputValue])

  const handleStop = useCallback(() => {
    onEvent('stopPlay')
  }, [])

  const renderMicrophone = useMemo(() => {
    return <div className="input-box no-select">
      <Button classnames="mircophone-btn" icon='icon-jianpan' type="s1" onClick={() => {handleBtn('keyboard')}}></Button>
      <div className="micophone-btn-tip no-select" {...(docEvent)}>按住&nbsp;&nbsp;说话</div>
    </div>
  }, [docEvent])

  // 键盘输入模块
  const renderInputbars = useMemo(() => {
    return <div className="input-box no-select">
      <Button classnames="mircophone-btn" icon="icon-changan" type="s1" onClick={() => handleBtn('microphone')}></Button>
      <input ref={inputRef} placeholder="快来和我唠唠嗑~" type="text" className="input" value={state.inputValue} onInput={onInput} onKeyDown={handleKeyDown}/>
      {/* <Button classnames="more-btn" icon="icon-wenjian" type="s3" onClick={(e) => { e.stopPropagation();handleBtn('more')}}></Button> */}
      <Button classnames="send-btn" icon="icon-fasong" type="s1" onClick={handleSend}></Button>
      <Button classnames="stop-btn" icon="icon-zanting01" type="s3" onClick={handleStop}></Button>
    </div>
  }, [state.inputValue, handleSend])

  return <div className={classnames("toolbar-box no-select", {recording: longPressTriggered, 'show-text': config.showText })}>
    {
      longPressTriggered && <div className="siriwave-box">
        <Siriwave theme="ios9"/>
      </div>
    }
    {
      state.mode === 'microphone' ? renderMicrophone : renderInputbars
    }
  </div>
}

export default forwardRef<ToolbarInstance, ToolbarProps>(Toolbar)
