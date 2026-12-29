# NH MNK 新器官扩展工程规范（新窗口省额度速查手册）

> **项目契约与验收门禁**：任何新器官或功能改动须先对齐 [`PRODUCT.md`](./PRODUCT.md)（产品边界与 5 步因果不变量）、[`DESIGN.md`](./DESIGN.md)（方案 A 视觉与 Blender 3D 硬规）与 [`VERIFY.md`](./VERIFY.md)（三层强制验收门禁），交付前必须通过 `npm.cmd run verify`。
> **协作范式升级**：旧版 Word 提示词手册（`NH_MNK_新窗口提示词手册*.docx`）已弃用，后续新增器官与多模块迭代统一采用单窗口 `run_workflow` / `/teamwork` 执行。
> 本文件供快速对齐工程改动点，**避免重复扫描全库浪费额度**；新增器官时以 `thyroid` / `brain` / `eye` 为参考样本即可，无需通读全部历史器官代码。

---

## 一、 环境与运行基线（已配置，勿重复折腾）

- **工作目录**：当前仓库根目录（`<repo_root>`）
- **Blender 5.3**：系统默认安装路径或环境变量 `NH_MNK_BLENDER_EXE`（由 `blender/build_all.py` 自动探测）
- **前端构建命令（Windows PowerShell 必用 `npm.cmd`）**：`npm.cmd run build`（自动执行 `tsc -b && vite build`，并将 `public/models/*.glb` 打包至 `dist/models/`）
- **常开独立后台服务**：运行在 `http://127.0.0.1:8799`（已配置 `Cache-Control: no-cache`）：
  - **仅改前端 / GLB**：执行 `npm.cmd run build` 后直接刷新浏览器即可生效，**无需重启服务**。
  - **修改了 `server/main.py`**（如新增器官白名单）：执行
    `powershell -ExecutionPolicy Bypass -File scripts/stop_background.ps1; powershell -ExecutionPolicy Bypass -File scripts/start_background.ps1`
- **公网静态托管守卫**：`src/services/localAssistant.ts` 已通过 `IS_LOCAL_HOST` 对所有本地 `8799` 接口做公网域名短路保护，确保部署到 Render / GitHub Pages 等 HTTPS 站点时零 Mixed Content 报错、零首屏等待。

---

## 二、 视觉、导航与 3D 建模锁定标准

1. **方案 A（精密生物图谱风）配色**：
   - 亮色默认底色：`#F6F5F0`（暖纸白），主色 `#1E3A34`（松烟墨绿），动脉 `#B84A39`，静脉 `#3A6B7C`，警示金 `#B88220`；同步兼容暗色深炭墨绿 `#101715`。
2. **可扩展分组顶栏导航（`Header.tsx`）**：
   - 顶栏中央已升级为 **「当前器官 ▾」按生理系统分组的下拉切换器**（配左右微箭头），支持无缝扩展至 25–30+ 模块且绝不挤压遮挡左上角 `← 人体总览` 按钮。新增器官时只需把 ID 加入 `Header.tsx` 的 `ORGAN_GROUPS` 与 `FLAT_ORGAN_ORDER` 即可。
3. **Blender 5.3 建模硬标准**：
   - 高细分有机雕刻 + 圆润倒角切缘 + 明确 3D 物理凹凸（**严禁平面贴纸感、严禁简陋硬塑料管、严禁血管接触面出现黑红脏 AO 污斑**）。
   - 统一 `export_yup=False`（Blender XYZ = Three.js XYZ），正面剖口朝向 `+Z`，体积控制在 `< 3.8 MB`。
   - 建完后仅跑 **1 次** Blender 无头预览渲染（正面 + 35° 斜角），用 `read_file` 自检零穿模、零黑影即过关。
4. **交互硬标准（统一 5 步因果流）**：
   - 顶部 5 步：`01`–`04` 为机制 + 内置 **因（手动滑块/快捷对照）** + **证（实时数值/曲线）** + 一句话日常行动因果提示；`05` 为全局视角 + 情景预设 + 4 联读数 + 完整 **果与策**（外显体征、原理推导→行动、日常误区避坑、明确急诊红旗、折叠笔记）。
   - 3D 视口默认静止/极克制生理微动，切换步骤平滑运镜并在用户手动拖拽时立刻让权；严禁重新加入“自动演示”，统一接入 **`情境自测`（2 道生活场景题 + 答题后 3D 自动切换验证）** 与 **划词即时术语速解**。

---

## 三、 新增 1 个器官/专题的精确 9 处改动清单

假设新增模块 ID 为 `<id>`（如 `tumor`、`pancreas`、`gallbladder`）：

1. **`blender/build_<id>.py` → `public/models/<id>.glb`**：按上述标准建模导出，在文件注释中记录精准 3D 锚点、粒子曲线与 5 步相机机位。
2. **`blender/build_all.py`**：在 `script_map` 和 `--organ` 参数中注册 `<id>`。
3. **`server/main.py`**：将 `<id>` 加入 `OrganLiteral` 白名单。
4. **`src/engines/<id>.ts`**：编写教学级集总参数生理模型（锚定《Guyton & Hall》/ 人卫《生理学》），导出 `DEFAULT_*_PARAMS`、`*_PRESETS`、`simulate*` 和图表数据函数。
5. **`src/i18n/translations.ts`**：扩充 `OrganId`，补齐中英双语 `organs.<id>`（含 4 步 `takeaway`）、`<id>Controls`、`<id>Flow`、`<id>States`（含 `principleToAction` 与 `commonMyths`）、`chartTitle*`、`bodyAtlas.organCards.<id>`。
6. **`src/data/challenges.ts` & `src/data/medicalGlossary.ts`**：新增该模块 2 道非应试生活情境自测题（含 `verifyParams`）与 4–6 条核心术语/公式离线词条。
7. **`src/components/BodyAtlasHome.tsx` & `src/components/Header.tsx`**：
   - 实体器官：在挂图解剖位置加上可点击器官与无交叉引线（上腹高密度区注意左右错落排布）。
   - 微观跨器官专题（如 `tumor` 癌变与早筛）：不硬插在躯干上，在首页右侧目录下方放置独立专题横条卡片。
   - 在 `Header.tsx` 的 `ORGAN_GROUPS` 与 `FLAT_ORGAN_ORDER` 中注册 `<id>`。
8. **`src/components/OrganViewport.tsx` & `src/components/PhysiologyChart.tsx`**：接入 `<id>.glb` 动画钩子、粒子/3D 弯曲箭头、5 步运镜与 1 张核心 SVG 生理曲线图。
9. **`src/components/ControlPanel.tsx` & `src/App.tsx`**：接入 5 步面板渲染与全局状态。

---

## 四、 极简省额度验收流程（仅跑 1 轮）

1. 执行 `npm.cmd run verify` 确保 26 模块跨注册表一致、GLB `< 3.8 MB`、脱敏通过且 `tsc -b && vite build` **0 错误**。
2. 重启 8799 服务并运行 `python scripts/verify_mnk.py --live --skip-build`，核验 `/api/health`、`/api/notes?organ=<id>` 与 `/models/<id>.glb` 全部返回 `200 OK`。
3. 浏览器打开 `http://127.0.0.1:8799`（1440×900）跑 **1 次精简检查**：核实 0 控制台报错 + 截 **2 张图**（首页新入口 + 新模块核心病变态/自测态），`read_file` 肉眼无穿模无遮挡即交付。

---

## 五、 v1.0 封板 26 模块分组总表（已全部上线验收）

| 分组 ID | 中文分组名称 | 已上线模块 ID（共 26 个） |
| --- | --- | --- |
| `cardiopulmonary` | 心肺与气道循环 | `alveolus`, `heart`, `airway`, `sinus`, `vein`, `immune` |
| `digestive` | 口腔与消化代谢 | `tooth`, `stomach`, `liver`, `gallbladder`, `pancreas`, `colon` |
| `renal_endocrine` | 泌尿与内分泌轴 | `nephron`, `bladder`, `thyroid` |
| `neuro_sensory` | 神经与精密感官 | `brain`, `eye`, `ear` |
| `musculoskeletal_surface` | 运动力学与体表 | `spine`, `knee`, `bone`, `muscle`, `skin` |
| `pelvic_emergency` | 两性盆腔急症 | `pelvis_male`, `pelvis_female` |
| `pathology_oncology` | 病理与防癌专题 | `tumor` |
