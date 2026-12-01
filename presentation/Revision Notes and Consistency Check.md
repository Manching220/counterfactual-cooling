# Final Presentation — 最终修改说明与科学一致性检查

版本：v2（规划叙事版），2026-12-01。v1 保留在仓库历史中。没有新增模型、实验或数据。

## 1. 叙事变化

- 全篇围绕一个核心规划问题：**Where should we plant trees to maximize cooling benefits for Philadelphia residents?** 这个问题出现在封面、第 3 页、第 11 页和演讲稿首尾。
- 按四个阶段组织：Stage 1 Understand the City（第 2、4 页）→ Stage 2 Estimate Cooling Potential（第 6–8 页）→ Stage 3 Compare Siting Strategies（第 9 页）→ Stage 4 Evaluate Environmental Equity（第 10 页）。各页右上角标注所属阶段。
- 不再把“AI 能否胜过传统方法”作为主线，它只是第 9 页策略比较中的一个次级结果。

## 2. 逐页修改

| 页 | 新标题 | 主要修改 |
|---|---|---|
| 1 | Counterfactual Cooling | 加入核心问题框；保留正式标题和真实 LST 地图；去掉 AI 主线 |
| 2 | Is the Hottest Place the Best Place to Plant Trees? | 三个城市现象（热、树冠、人口）对应三张地图；底部写出规划矛盾 |
| 3 | From Heat Mapping to Planting Decisions | 三层：Prediction / Cooling Potential / Planning Decisions and Equity；加四阶段路线条；RQ1–RQ5 归入三层 |
| 4 | Understanding Philadelphia | 35,230 cells、100 m、1.59 M residents；数据分三组；注明 Landsat 30 m 是产品输出网格 |
| 5 | Research Framework | 四个模块：U-Net / LightGBM / 反事实模拟 + 历史比较 / 预算选址 + 人口加权评价；每个模块配一张真实小图（新渲染） |
| 6 | Mapping Canopy and Predicting Urban Heat | 左：U-Net 样本 + IoU 0.699 vs 0.528；右：空间 CV R² 图 + 0.862；SHAP 图移到附录 D，正式页只保留一句话 |
| 7 | How Reliable Are the Cooling Estimates? | −0.652 vs −0.359、约 1.8 倍；说明单调约束使方向一致不是独立证据；“scenario estimates, not causal effects” |
| 8 | Where Could Additional Trees Provide Cooling? | 新渲染三联图（扩张容量 / 局部降温潜力 / 200 ha 模型定向情景）；排序公式与完整模型评价分成两个框；预算 = 新增树冠面积；启发式，不保证全局最优 |
| 9 | Which Planting Strategy Delivers the Greatest Benefit? | 200 ha 条形图为主图（八种策略统一配色），50–400 ha 曲线为辅图；注明同一温度模型评价；保留无约束模型例外；结论：Population distribution is a major factor |
| 10 | Who Benefits from Tree Planting? | 新渲染三张推荐区地图，标签为 All Residents / Residents 65+ / Below Poverty；两张数字卡片；注明比较基准；用 Jaccard 0.34 / 0.33 代替“约三分之一” |
| 11 | From Cooling Estimates to Planning Decisions | 三条规划发现、实践建议、三项局限；右侧候选区地图（标明属于 Model-targeted，且不是收益最高的策略）；推荐的结束语 |
| 12–18 | Appendix A–G | 删除全部 “(AI)” 标签；附录 B/C 加入“为什么用 U-Net / LightGBM”；附录 D 加入“为什么有差距”；附录 E 加入完整评分规则和“为什么人口规则表现更好”；附录 F 加入比较基准和“未检验简单群体规则”；附录 G 标题改为种植可行性 |

## 3. 术语统一

- 页面上的 “AI” 只出现在课程名 AI for Urban Sustainability 中（封面和页脚）。演讲稿中不再出现 “AI”，改用 machine learning / deep learning / the model。
- 已替换的说法：Research Framework，U-Net / LightGBM，Model-estimated Cooling，Estimated Cooling Potential，Model-targeted Strategy，Model-targeted (All Residents / 65+ / Poverty)。
- 颜色语义：绿色 = 树冠与规划建议；橙色 = 热；蓝色 = 模型估计与 Model-targeted 策略；灰色 = 辅助信息。策略颜色与报告图一致。

## 4. 科学严谨性检查

| 检查项 | 结果 |
|---|---|
| 所有数字与最终报告 / 结果表一致 | ✅ 自动提取 18 页及备注中的 249 个数值，逐一与 `final_report.md` 和 `outputs/final/*.csv` 比对。全部能找到原值，或是表中数值的四舍五入、千位换算（如第 9 页曲线 695.4 k）或符号写法（损失在表中存为正数）。 |
| Model-targeted 被描述为启发式选址策略 | ✅ 第 8 页 “heuristic … not a global optimum”；答辩题 16 |
| 排序评分与完整模型评价明确区分 | ✅ 第 8 页分为两个框；附录 E |
| 不把模型估计说成因果效果 | ✅ 第 7、11 页；术语检索：没有 natural experiment、causal cooling effect、optimal、proven |
| 准确解释 person-°C | ✅ 第 8 页（公式、比较指标、不是气温或个人热暴露）；答辩题 2 |
| 预算是新增树冠面积 | ✅ 第 8 页约束和演讲稿 |
| 公平比较的基准写清楚 | ✅ 第 10 页 “relative to Model-targeted (All Residents), 200 ha”；附录 F 表头 |
| 保留敏感性分析中的例外 | ✅ 第 9 页和附录 E（无约束评价下 +0.6 %） |
| 推荐区不说成最优或已经实地验证 | ✅ 第 11 页地图说明；附录 G |
| 使用真实研究地图和图表 | ✅ 所有地图都由最终运行的网格数据渲染；新图：s05 缩略图、s08 三联图、s10 公平地图、s11 候选区地图 |
| PPT 与演讲稿术语一致 | ✅ 演讲稿关键词取自页面文字；提示卡关键词与页面一致 |
| 始终围绕核心问题 | ✅ 第 1、3、11 页和演讲稿首尾 |
| 渲染 18 页并检查版面 | ✅ validate.py 通过；用 LibreOffice 渲染全部 18 页，修正了封面标题换行、第 5 页模块标题重叠、第 8 页地图与公式框重叠、第 10 页卡片标题换行、第 11 页图注被截断 |

## 5. 仍需你处理

1. **姓名**：封面仍是 GitHub 用户名 “Manching220”，请在 PowerPoint 中替换成正式姓名。我没有你的正式姓名，因此没有自行填写。
2. **在 PowerPoint 中检查**：版面检查用的是 LibreOffice 渲染。字体是 Arial，宽度一致，但仍建议用 PowerPoint 快速翻一遍。
3. **字号**：正式页正文为 15–20 pt；第 8 页和第 11 页的说明文字、图例为 11–14 pt；第 8 页地图中的文字约 13 pt。为了在图表旁放下需要的解释，没有全部做到 20 pt。
4. **报告本身未改**：本轮只修改演讲材料。`final_report` 的图 2（流程图中的 “AI models”）和图 8（“Model-targeted (AI)”）仍保留旧标签，这两张图都没有用在 PPT 中。如果需要，可以另外更新报告的术语。
