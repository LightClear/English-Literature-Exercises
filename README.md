# English Shuati

英美文学作者、作品与术语刷题小工具。项目是一个纯前端静态页面，可以直接在浏览器中打开使用，不需要安装依赖或启动后端服务。

## 功能

- 作者选作品：根据作者选择对应文学作品。
- 作品选作者：根据作品反选作者。
- 术语默写：练习英美文学相关术语的英文定义。
- 可切换中文提示显示。
- 可设置选项数量：4、5、6 或 8 个选项。
- 自动下一题开关。
- 实时统计答题数、正确数和正确率。

## 文件结构

```text
.
├── index.html          # 页面入口
├── style.css           # 页面样式
├── script.js           # 刷题逻辑
├── data.js             # 作者与作品题库
├── data.json           # 作者与作品题库源数据
├── data_shuyu.js       # 术语题库
├── data_shuyu.json     # 术语题库源数据
└── docs/               # 文档与备份
```

## 本地使用

直接用浏览器打开 `index.html` 即可。

也可以在项目目录中启动一个简单的本地静态服务：

```bash
python -m http.server 8000
```

然后访问：

```text
http://localhost:8000
```

## 数据维护

- 作者与作品数据主要维护在 `data.json` / `data.js`。
- 术语数据主要维护在 `data_shuyu.json` / `data_shuyu.js`。
- 如果修改 JSON 数据后页面没有变化，需要同步更新对应的 `.js` 数据文件。

## GitHub 推送

本项目已经初始化为 Git 仓库。后续如果要推送到 GitHub，需要先创建远程仓库，然后添加远程地址：

```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```
