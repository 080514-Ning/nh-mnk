# NH MNK 三层强制验收门禁（VERIFY）

> **执行原则**：任何代码、文案、生理引擎、接口或 3D 资产改动，在向用户交付前**必须按层通过以下验收门禁**。未跑过门禁的改动不得声称“已完成”。

---

## Layer 1：静态一致性、资产完整性与构建门禁（每次改动必跑）

在仓库根目录执行单条命令：

```powershell
npm.cmd run verify
```

> 开发中途仅做秒级静态自检可运行 `npm.cmd run verify:fast`（跳过 `tsc`/`vite` 构建），但**最终交付前必须完整通过 `npm.cmd run verify`（退出码 `0`）**。

`scripts/verify_mnk.py` 自动核验以下 4 项硬指标：

1. **跨注册表一致性与资产齐备**：
   - `server/main.py` 中的 `OrganLiteral` 与 `src/components/Header.tsx` 中的 `FLAT_ORGAN_ORDER`、`ORGAN_GROUPS` 集合完全一致、无重复、无遗漏。
   - 每个器官 ID `<id>` 必须同时具备：
     - `blender/build_<id>.py`
     - `public/models/<id>.glb`（文件存在、体积 `< 3.8 MB`、文件头以 `glTF` 魔数起始）
     - `src/engines/<id>.ts`（含下划线 ID 对应驼峰命名，如 `pelvis_male` → `pelvisMale.ts`）
2. **脱敏与隐私基线**：
   - 扫描 `src/` 与 `render.yaml`，确保零硬编码 API Key / 私钥、零本机个人目录或桌面绝对路径泄漏。
3. **26 个生理引擎自动化数值回归（`npm.cmd run verify:engines` / `scripts/verify_engines.mjs`）**：
   - 零额外第三方依赖，遍历全部 26 个 `src/engines/*.ts`；
   - 校验默认稳态与全部预设输出严格有限（零 `NaN`/`Infinity`）、每器官至少 2 个《Guyton & Hall》生理因果方向扰动断言、以及图表曲线采样函数返回非空合法坐标。
4. **前端零错误编译**：
   - 执行 `npm.cmd run build`（`tsc -b && vite build`）返回退出码 `0`，且 `dist/index.html` 与全部 `dist/models/<id>.glb` 产物完整生成。

---

## Layer 2：3D 视觉与几何自检门禁（改动 `blender/` 或 `.glb` 时必跑）

涉及任何新建或修改 3D 模型时，必须在 Blender 5.3 无头模式下输出预览图并用 `read_file` 亲自肉眼检查：

- **4 视角标准**：正视（`+Z` 剖面）、35° 斜角、侧视、背面/顶视（小幅微调至少检查正面 + 35° 斜角；新建器官或重构拓扑必须跑齐 4 视角）。
- **逐项核对清单**：
  - 剖面切缘具备圆润有机倒角，无锐利穿插或纸片感；
  - **零穿模（zero clipping）**、零构件错位悬浮；
  - 血管与组织交界处**零黑红脏 AO 污斑（zero AO stains）**；
  - 剖口朝向 `+Z`、导出已设 `export_yup=False`、体积 `< 3.8 MB`。

---

## Layer 3：8799 本地服务与浏览器零报错门禁（交付前必跑）

1. **8799 端口 HTTP / API 实测**：
   - 若修改了 `server/main.py`（如新增器官白名单），先重启本地常驻服务：
     ```powershell
     powershell -ExecutionPolicy Bypass -File scripts/stop_background.ps1; powershell -ExecutionPolicy Bypass -File scripts/start_background.ps1
     ```
   - 运行带实时探针的验收命令并确认全绿：
     ```powershell
     python scripts/verify_mnk.py --live --skip-build
     ```
   - 自动核验 `http://127.0.0.1:8799/`、`/api/health`、全部 `/models/<id>.glb`（`200 OK` + `glTF` 魔数）与 `/api/notes?organ=<id>`（`200 OK` + 合法 JSON）。
2. **无头浏览器零报错与视觉抽检**：
   - 在 **1440×900** 视口访问 `http://127.0.0.1:8799`，核实浏览器 Console **0 Error、0 未捕获异常、0 网络 404**。
   - 截取关键画面（人体总览新入口 + 改动模块病变态/自测态）并用 `read_file` 检查：无穿模、无文字/顶栏遮挡、桌面端无多余整页滚动条，确认无误后方可交付。
