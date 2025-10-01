export default {
  plugins: {
    'postcss-pxtorem': {
      rootValue: 25.875, // 这里是你的设计稿的基准字体大小，比如设计稿是1920px宽，你用16px作为基准字体大小，则这里是1920 / 16 = 120
      propList: ['*'], // 需要做转换的属性，如`hight`、`width`、`margin`、`padding`等，*表示全部
      minPixelValue: 2, // 最小转换数值，如果为2，则2px会被转换，1px则不会
    },
  },
};