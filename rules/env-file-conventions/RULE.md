---
name: env-file-conventions
description: 环境变量文件规范：变量值统一使用双引号，并保持解析后的值不变。
trigger: glob
alwaysApply: false
globs: ['**/.env', '**/.env.*']
---

# 环境变量文件规范

## 统一使用双引号

在 `.env`、`.env.*` 环境变量文件及其示例文件中，所有变量赋值统一使用 `KEY="value"` 格式，避免同一文件混用无引号、单引号和双引号。

- 字符串、数字文本、布尔文本均使用双引号。
- 空值写为 `KEY=""`，不写为 `KEY=`。
- 引号包裹变量值，不包裹变量名；等号两侧不加空格。
- 注释放在引号外，或单独占一行。

统一格式便于阅读和维护，也能明确包含 `#` 或首尾空格的值的边界。加引号不改变变量类型，数值和布尔值仍需由使用方解析。

正确示例：

```dotenv
NODE_ENV="production"
PORT="3000"
DEBUG="false"
EMPTY=""
APP_NAME="Example App"
EXAMPLE_VALUE="abc#123"
PADDED_VALUE="  hello  "
```

反例：

```dotenv
NODE_ENV=production
PORT='3000'
DEBUG="false"
EMPTY=
```

## 保持解析结果不变

- 调整引号前，确认实际读取工具对双引号、反斜杠、换行和变量展开的处理方式。
- 对含 `\n`、`\r`、内嵌双引号、反斜杠或 `$` 的值，按实际解析器规则处理并验证结果；不要套用 JSON 或 Shell 的转义规则。
- 不通过直接给所有值套双引号的批量替换改变原值；无法确认等价表达时先核实解析行为。
- 修改实际环境配置前，遵守所属项目的文件授权和敏感配置限制；本规则不授予修改权限。
