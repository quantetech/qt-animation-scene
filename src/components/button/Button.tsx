import classnames from "classnames";
import React, { useMemo } from "react"
import './button.scss'

type ButtonProps = {
  children?: React.ReactElement;
  icon?: string;
  classnames?: string;
  type?: 's1' | 's2' | 's3';
  text?: string;
  disabled?: boolean;
  onClick?: (e: any) => void;
}
const Button = (props: ButtonProps) => {
  const {
    type = 's1',
    onClick = () => {}
  } = props

  const render = useMemo(() => {
    if (props.children) {
      return props.children
    }
    if (type === 's1' || type === 's3') {
      return <i className={classnames('iconfont', props.icon)}></i>
    }
    return <div className="cont-box">
      <i className={classnames('iconfont', props.icon)}></i>
      <span className="text">{props.text}</span>
    </div>
  }, [type, props.children, props.icon, props.text])

  return <div className={classnames('button-box', [props.classnames, `type-${type}`, {disabled: props.disabled}])} onClick={onClick}>
    {
      render
    }
  </div>
}

export default Button
