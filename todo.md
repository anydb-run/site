结合命令行 i18n-site（参考 /Users/z/i18n/i18n.site ）翻译和 pug 做一个静态网站生成器

核心观点是，需要被 SEO 的部分，放到静态页面，不需要 SEO 的部分，做成 web 组件的 js，加载（比如语言选择）

pug 放到 ./src/pug

用 page.nt 配置 markdown 和 pug 模板的映射

自动扫描 pug 用了哪些自定义组件，生成的 html 中自动 import 对应的 js

输出目录为 dist，配置 gitignore

url 路径类似  域名/语言/xxx

同时生成 域名/xxx

并且生成

网页组件每个有独立的语言文件

语言文件有接口



i18n.js

export default (lang_hash_li)=>{
 (func)=>{
  return ()=>{
    //unbind()
  }
  }
}

onI18n( ( i18n )=>{})

语言文件

lib
  newEl.js

我的需求是写一个前端组件框架，类似 svelte，面向网页组件（web compent），内置国际化（修改语言不需要刷新），编译期会把 nt 转为数组（用@i18n.site/nt 解析）
webc
  lang.js
    export default () => {
      const b = newB()
      $i18n((select)=>{
        h2.innerText=select
      });
      b.insertBefore(h2)
      return b
    }
  lang
    i18n
      zh/_.nt
        select: 请选择您的语言