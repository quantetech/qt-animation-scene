import classnames from "classnames";
import { useMemo } from "react"
import './recorder.scss'

type RecorderProps = {
  classnames?: string;
}
const Recorder = (props: RecorderProps) => {

  const list = useMemo(() => {
    return new Array(32).fill(0);
  }, [])

  return <div className={classnames('recorder-box', props.classnames)}>
    {
      list.map((_, idx) => <div key={idx} className="line"></div>)
    }
  </div>
}

export default Recorder
