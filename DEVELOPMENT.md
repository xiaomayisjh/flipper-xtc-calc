# XTC计算器开发文档

## 项目结构

```
flipper-xtc-calc/
├── xtc_calculator.js    # 主应用文件
├── manifest.txt         # 应用清单文件
├── README.md           # 用户使用说明
├── TESTING.md          # 测试指南
└── DEVELOPMENT.md      # 开发文档（本文件）
```

## 代码架构

### 模块依赖

```javascript
event_loop          // 事件循环管理
    ↓
gui                 // GUI框架
    ↓
├── text_input      // 文本输入视图
├── submenu         // 子菜单视图
├── text_box        // 文本显示视图
└── dialog          // 对话框视图
```

### 核心组件

#### 1. 算法模块

**calculateV1(code, mode)**
- 功能: 处理10位校验码（V1算法）
- 参数:
  - `code`: 字符串，10位数字
  - `mode`: 字符串，"adb"或"zj"
- 返回: 字符串，计算结果
- 算法流程:
  1. 解析输入为5个两位数
  2. 第一轮XOR和加法运算
  3. 格式化中间结果
  4. 第二轮XOR和加法运算
  5. 格式化最终结果

**calculateV2(code, mode)**
- 功能: 处理8位校验码（V2算法）
- 参数:
  - `code`: 字符串，8位数字
  - `mode`: 字符串，"adb"或"zj"
- 返回: 字符串，计算结果
- 算法流程:
  1. 根据模式确定num值
  2. 计算密钥位置和值
  3. 第一轮解密
  4. 随机生成新密钥位置
  5. 第二轮加密
  6. 添加校验位

**calculateCode(code, mode)**
- 功能: 主计算入口，根据长度选择算法
- 参数:
  - `code`: 字符串，校验码
  - `mode`: 字符串，"adb"或"zj"
- 返回: 字符串，计算结果
- 逻辑:
  - 8位 → V2算法（带重试机制）
  - 其他 → V1算法

#### 2. 状态管理

```javascript
let state = {
    mode: "adb",        // 当前模式: "adb" 或 "zj"
    inputCode: "",      // 用户输入的校验码
    result: ""          // 计算结果
};
```

#### 3. 视图管理

**views对象**
- `mainMenu`: 主菜单（submenu）
- `codeInput`: 输入界面（text_input）
- `result`: 结果显示（text_box）
- `about`: 关于页面（dialog）

#### 4. 事件处理

**主菜单事件**
```javascript
eventLoop.subscribe(views.mainMenu.chosen, handler)
```
- index 0: 进入输入界面
- index 1: 切换模式
- index 2: 显示关于
- index 3: 退出应用

**输入完成事件**
```javascript
eventLoop.subscribe(views.codeInput.input, handler)
```
- 验证输入
- 执行计算
- 显示结果

**导航事件**
```javascript
eventLoop.subscribe(gui.viewDispatcher.navigation, handler)
```
- 处理返回键
- 返回主菜单

## 开发环境设置

### 方法1: 使用Flipper Zero CLI

```bash
# 连接Flipper Zero
ufbt cli

# 编辑文件
storage write /ext/apps/Scripts/xtc_calculator.js xtc_calculator.js

# 运行脚本
js /ext/apps/Scripts/xtc_calculator.js
```

### 方法2: 使用VS Code

1. 安装Flipper Zero固件仓库
```bash
git clone https://github.com/flipperdevices/flipperzero-firmware.git
cd flipperzero-firmware
```

2. 配置VS Code
- 安装JavaScript/TypeScript扩展
- 配置IntelliSense路径

3. 开发流程
- 编辑代码
- 通过qFlipper或CLI上传
- 在设备上测试

### 方法3: 使用模拟器（推荐）

```bash
# 克隆固件
git clone https://github.com/flipperdevices/flipperzero-firmware.git
cd flipperzero-firmware

# 编译固件
./fbt

# 运行模拟器
./fbt gui
```

## 调试技巧

### 1. 日志输出

Flipper Zero JavaScript不支持console.log，但可以使用以下方法：

```javascript
// 使用dialog显示调试信息
let debugDialog = dialogView.makeWith({
    header: "Debug",
    text: "Value: " + someVariable,
    center: "OK"
});
gui.viewDispatcher.switchTo(debugDialog);
```

### 2. 错误处理

```javascript
try {
    // 可能出错的代码
} catch (e) {
    // 显示错误信息
    views.result.set("text", "Error: " + e.toString());
    gui.viewDispatcher.switchTo(views.result);
}
```

### 3. 状态检查

在关键位置添加状态检查：

```javascript
// 检查输入
if (!isDigitsOnly(code)) {
    // 显示错误
    return;
}

// 检查长度
if (code.length !== 8 && code.length !== 10) {
    // 显示错误
    return;
}
```

## 常见问题解决

### 问题1: 视图不显示

**原因**: 视图未正确初始化或切换
**解决**:
```javascript
// 确保视图已创建
let view = textBoxView.make();

// 设置内容
view.set("text", "Content");

// 切换到视图
gui.viewDispatcher.switchTo(view);
```

### 问题2: 事件不触发

**原因**: 事件订阅顺序错误
**解决**:
```javascript
// 先创建视图
let view = submenuView.make();

// 再订阅事件
eventLoop.subscribe(view.chosen, handler);

// 最后显示视图
gui.viewDispatcher.switchTo(view);
```

### 问题3: 字符串操作错误

**原因**: JavaScript引擎限制
**解决**:
```javascript
// 使用slice而不是substring
let part = str.slice(0, 2);

// 使用to_string转换数字
let numStr = to_string(123);

// 使用parseInt解析
let num = parseInt(str);
```

## 性能优化

### 1. 减少视图创建

```javascript
// 不好: 每次都创建新视图
function showResult(text) {
    let view = textBoxView.make();
    view.set("text", text);
    gui.viewDispatcher.switchTo(view);
}

// 好: 复用视图
let resultView = textBoxView.make();
function showResult(text) {
    resultView.set("text", text);
    gui.viewDispatcher.switchTo(resultView);
}
```

### 2. 优化算法

```javascript
// 不好: 多次字符串拼接
let result = "";
for (let i = 0; i < arr.length; i++) {
    result = result + arr[i];
}

// 好: 使用数组
let parts = [];
for (let i = 0; i < arr.length; i++) {
    parts.push(arr[i]);
}
let result = parts.join("");
```

### 3. 避免不必要的计算

```javascript
// 缓存计算结果
if (state.inputCode === lastInput && state.mode === lastMode) {
    return state.result;
}
```

## 扩展功能建议

### 1. 历史记录

```javascript
let history = [];

function addToHistory(input, mode, result) {
    history.push({
        input: input,
        mode: mode,
        result: result,
        timestamp: Date.now()
    });
    
    // 限制历史记录数量
    if (history.length > 10) {
        history.shift();
    }
}
```

### 2. 批量计算

```javascript
function batchCalculate(codes, mode) {
    let results = [];
    for (let i = 0; i < codes.length; i++) {
        results.push(calculateCode(codes[i], mode));
    }
    return results;
}
```

### 3. 配置保存

```javascript
let storage = require("storage");

function saveConfig() {
    storage.write("/ext/apps/Scripts/xtc_config.txt", 
                  JSON.stringify(state));
}

function loadConfig() {
    let data = storage.read("/ext/apps/Scripts/xtc_config.txt");
    if (data) {
        state = JSON.parse(data);
    }
}
```

### 4. 自定义主题

```javascript
let themes = {
    light: {
        background: "white",
        text: "black"
    },
    dark: {
        background: "black",
        text: "white"
    }
};
```

## 代码规范

### 命名约定

- 变量: 小驼峰 `myVariable`
- 函数: 小驼峰 `myFunction()`
- 常量: 大写下划线 `MY_CONSTANT`

### 注释规范

```javascript
/**
 * 计算XTC校验码
 * @param {string} code - 输入的校验码
 * @param {string} mode - 计算模式 ("adb" 或 "zj")
 * @returns {string} 计算结果
 */
function calculateCode(code, mode) {
    // 实现
}
```

### 错误处理

```javascript
// 总是使用try-catch包裹可能出错的代码
try {
    let result = riskyOperation();
    return result;
} catch (e) {
    return "";  // 返回安全的默认值
}
```

## 测试策略

### 单元测试

```javascript
// 测试辅助函数
function testIsDigitsOnly() {
    assert(isDigitsOnly("123") === true);
    assert(isDigitsOnly("abc") === false);
    assert(isDigitsOnly("12a") === false);
}

// 测试算法
function testCalculateV1() {
    let result = calculateV1("1234567890", "adb");
    assert(result.length === 10);
    assert(isDigitsOnly(result));
}
```

### 集成测试

```javascript
// 测试完整流程
function testFullFlow() {
    // 1. 启动应用
    // 2. 输入数据
    // 3. 验证结果
    // 4. 切换模式
    // 5. 再次测试
}
```

## 发布清单

发布新版本前的检查项：

- [ ] 所有测试用例通过
- [ ] 代码已格式化
- [ ] 注释完整
- [ ] README更新
- [ ] 版本号更新
- [ ] 在真实设备上测试
- [ ] 性能测试通过
- [ ] 无内存泄漏

## 贡献指南

### 提交代码

1. Fork项目
2. 创建特性分支
3. 提交更改
4. 推送到分支
5. 创建Pull Request

### 代码审查

- 遵循代码规范
- 添加必要的测试
- 更新相关文档
- 确保向后兼容

## 资源链接

- [Flipper Zero官方文档](https://docs.flipper.net/)
- [JavaScript API文档](https://developer.flipper.net/flipperzero/doxygen/js.html)
- [GUI模块文档](https://developer.flipper.net/flipperzero/doxygen/js_gui.html)
- [社区论坛](https://forum.flipper.net/)
- [GitHub仓库](https://github.com/flipperdevices/flipperzero-firmware)

## 版本历史

### v1.0.0 (2026-01-17)
- 初始版本
- 实现V1和V2算法
- 完整GUI界面
- 支持ADB和自检模式

---

**开发者注意**: 
- 保持代码简洁清晰
- 优先考虑用户体验
- 充分测试后再发布
- 及时更新文档
