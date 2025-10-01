(function flexible(window, document) {
  var docEl = document.documentElement
  var dpr = window.devicePixelRatio || 1
  var root = document.querySelector('#root')
  const maxWidth = import.meta.env.VITE_MAX_SCREEN_WIDTH

  function px2rem(px) {
    var rootValue =  25.875
    return `${px / rootValue}rem`
  }
  // adjust body font size
  function setBodyFontSize() {
    if (document.body) {
      document.body.style.fontSize = (16 * dpr) + 'px'
      document.body.style.setProperty('--max-width', px2rem(maxWidth))
    } else {
      document.addEventListener('DOMContentLoaded', setBodyFontSize)
    }
  }
  setBodyFontSize();

  // set 1rem = viewWidth / 16
  function setRemUnit() {
    var rem = Math.min(docEl.clientWidth, 1080) / 16
    docEl.style.fontSize = rem + 'px'
    if (docEl.clientWidth > maxWidth) {
      root.classList.add('outer-size')
    } else {
      root.classList.remove('outer-size')
    }
  }

  setRemUnit();

  // reset rem unit on page resize
  window.addEventListener('resize', setRemUnit)
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      setRemUnit()
    }
  })

  // detect 0.5px supports
  if (dpr >= 2) {
    var fakeBody = document.createElement('body')
    var testElement = document.createElement('div')
    testElement.style.border = '.5px solid transparent'
    fakeBody.appendChild(testElement)
    docEl.appendChild(fakeBody)
    if (testElement.offsetHeight === 1) {
      docEl.classList.add('hairlines')
    }
    docEl.removeChild(fakeBody)
  }
}(window, document));
