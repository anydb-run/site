结合命令行 i18n-site（参考 /Users/z/i18n/i18n.site ）翻译和 pug 做一个静态网站生成器

核心观点是，需要被 SEO 的部分，放到静态页面，不需要 SEO 的部分，做成 web 组件的 js，加载（比如语言选择）

输出目录为 dist，配置 gitignore

url 路径类似  域名/语言/xxx

同时生成 域名/xxx

并且生成