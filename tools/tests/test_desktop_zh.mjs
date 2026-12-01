#!/usr/bin/env node
/**
 * Grok Build 桌面端汉化运行时回归测试 (零外部依赖)
 *
 * 重点验证:
 * 1. 多文本节点插值合并时绝不销毁子节点，且绝不打断 TreeWalker 后续遍历（防回退回归测试）。
 * 2. 所有核心设置页、下拉菜单、侧边栏、动态模板全部准确翻译。
 * 3. MCP / API Keys / Base URL / LSP 等专业术语严格保持英文原样。
 * 4. .monaco-editor / .xterm / code 内部文本绝不被误译。
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const runtimePath = path.resolve(__dirname, "../../desktop-pack/grok-build-zh.js");
const runtimeCode = fs.readFileSync(runtimePath, "utf8");

// --- 轻量级 DOM + TreeWalker 模拟器（严格复现浏览器中修改 textContent 销毁子节点导致游标脱离的行为） ---
const NodeConst = { ELEMENT_NODE: 1, TEXT_NODE: 3, DOCUMENT_NODE: 9 };
const NodeFilterConst = { SHOW_ELEMENT: 1, SHOW_TEXT: 4 };

class MockText {
  constructor(value, parent = null) {
    this.nodeType = NodeConst.TEXT_NODE;
    this.nodeValue = value;
    this.parentElement = parent;
    this.isConnected = true;
  }
}

class MockElement {
  constructor(tag, classes = [], attrs = {}) {
    this.nodeType = NodeConst.ELEMENT_NODE;
    this.tagName = tag.toUpperCase();
    this.classes = new Set(classes);
    this.attrs = new Map(Object.entries(attrs));
    this.childNodes = [];
    this.parentElement = null;
    this.isConnected = true;
  }
  get childElementCount() {
    return this.childNodes.filter((c) => c.nodeType === NodeConst.ELEMENT_NODE).length;
  }
  get textContent() {
    return this.childNodes
      .map((c) => (c.nodeType === NodeConst.TEXT_NODE ? c.nodeValue : c.textContent))
      .join("");
  }
  set textContent(val) {
    // 严格模拟浏览器：重写 textContent 会使旧子节点脱离文档！
    for (const c of this.childNodes) {
      c.parentElement = null;
      c.isConnected = false;
    }
    this.childNodes = [new MockText(String(val), this)];
  }
  appendChild(child) {
    child.parentElement = this;
    this.childNodes.push(child);
    return child;
  }
  hasAttribute(k) {
    return this.attrs.has(k);
  }
  getAttribute(k) {
    return this.attrs.get(k);
  }
  setAttribute(k, v) {
    this.attrs.set(k, v);
  }
  matchesSingle(sel) {
    const s = sel.trim();
    if (s.startsWith(".")) return this.classes.has(s.slice(1));
    if (s.startsWith("[") && s.endsWith("]")) {
      const inner = s.slice(1, -1);
      if (inner.includes("=")) {
        const [k, rawV] = inner.split("=");
        return this.attrs.get(k) === rawV.replace(/^['"]|['"]$/g, "");
      }
      return this.attrs.has(inner);
    }
    return this.tagName.toLowerCase() === s.toLowerCase();
  }
  closest(selectorList) {
    const selectors = selectorList.split(",");
    let cur = this;
    while (cur) {
      for (const sel of selectors) {
        if (cur.matchesSingle(sel)) return cur;
      }
      cur = cur.parentElement;
    }
    return null;
  }
}

function createTreeWalker(root) {
  let current = root;
  function nextInSubtree(node) {
    if (node.nodeType === NodeConst.ELEMENT_NODE && node.childNodes.length > 0) {
      return node.childNodes[0];
    }
    let cur = node;
    while (cur && cur !== root) {
      const p = cur.parentElement;
      if (!p) return null; // 节点已脱离 DOM 树时中断，精确复现浏览器行为！
      const idx = p.childNodes.indexOf(cur);
      if (idx === -1) return null;
      if (idx + 1 < p.childNodes.length) return p.childNodes[idx + 1];
      cur = p;
    }
    return null;
  }
  return {
    nextNode() {
      current = nextInSubtree(current);
      return current;
    },
  };
}

function buildTestDom() {
  const body = new MockElement("body");

  const addText = (text, tag = "div") => {
    const el = new MockElement(tag);
    el.appendChild(new MockText(text, el));
    body.appendChild(el);
    return el;
  };

  const addMultiText = (parts, tag = "div") => {
    const el = new MockElement(tag);
    for (const part of parts) {
      el.appendChild(new MockText(part, el));
    }
    body.appendChild(el);
    return el;
  };

  // 1. 顶部先放多个插值多文本节点（复现上一轮导致页面下半部分全部回退英文的触发场景！）
  const multi1 = addMultiText(["Controls which windows ", "Grok Build", " restores on startup"]);
  const multi2 = addMultiText([
    "Allow agent to switch to modes like Plan or Debug without asking. When off, ",
    "Grok Build",
    " asks first, but skips if unanswered within 15 seconds.",
  ]);
  const multi3 = addMultiText(["Glob patterns for files where ", "Grok Build", " Tab will not suggest"]);

  // 2. 紧跟在其后的所有回归验证节点（必须 100% 全部被翻译，绝不能被前面的多文本节点中断！）
  const checks = [
    [addText("Notifications"), "通知"],
    [addText("System Notifications"), "系统通知"],
    [addText("Extension Security"), "扩展安全"],
    [addText("Privacy"), "隐私"],
    [addText("Privacy Mode"), "隐私模式"],
    [addText("Log Out"), "退出登录"],
    [addText("Third-Party Imports"), "第三方配置导入"],
    [addText("Context and Tools"), "上下文与工具"],
    [addText("Execution and Approvals"), "执行与审批"],
    [addText("Learn more"), "了解更多"],
    [addText("Codebase"), "代码库索引"],
    [addText("Index Repositories for Instant Grep"), "为代码仓库建立索引以加速 Grep 搜索"],
    [addText("Enable LSPs"), "启用 LSP"],
    [addText("Browser Automation"), "浏览器自动化"],
    [addText("Connected to Browser Tab"), "已连接到浏览器标签页"],
    [addText("HTTP Compatibility Mode"), "HTTP 兼容模式"],
    [addText("Required Domains"), "必需访问的域名"],
    [addText("Copy Domains"), "复制域名"],
    [addText("Network Diagnostics"), "网络诊断"],
    [addText("Run Diagnostic"), "运行诊断"],
    [addText("Max Worktrees"), "最大 Worktree 数量"],
    [addText("No Grok Build-managed worktrees on this machine."), "本机暂无由 Grok Build 管理的 Worktree。"],
    [addText("Show 32 more"), "显示其余 32 项"],
    [addText("Current Plan"), "当前套餐"],
    [addText("Upgrade Available"), "可升级套餐"],
    [addText("Weekly usage resets on 12月6日 (6 days left)"), "每周用量将于 12月6日 重置（剩余 6 天）"],
    [addText("Allowlist (with Sandbox)"), "仅白名单（启用沙箱）"],
    [addText("Steer"), "实时引导"],
    [addText("Agent Window"), "代理窗口"],
    [addText("Update Access"), "更新通道"],
    [addText("Search repos, cloud environments..."), "搜索代码仓库、云端环境..."],
    [addText("Search skills, context, chats..."), "搜索技能、上下文、历史对话..."],
    [addText("Search branches..."), "搜索分支..."],
    [addText("Recents"), "最近使用"],
    [addText("Start from scratch"), "从零开始"],
    [addText("This Mac"), "本机 (This Mac)"],
    [addText("Use Existing..."), "使用已有目录..."],
    [addText("Run on"), "运行位置"],
    [addText("Not cloned"), "尚未克隆"],
    [addText("Remote Machine"), "远程主机"],
    [addText("Generate an implementation plan"), "生成详细实施方案"],
    [addText("Pinpoint the root cause of an issue"), "精准定位问题根因"],
    [addText("Orchestrate multiple subagents in parallel"), "并行调度多个子代理协同工作"],
    [addText("Answer questions without making edits"), "仅解答疑问，不修改代码"],
    [addText("Attach"), "添加附件"],
    [addText("Grok Build is now on iOS"), "Grok Build 现已登陆 iOS"],
    [addText("Download now"), "立即下载"],
    [addText("Debug Mode reproduces and solves your most difficult bugs - hit shift+tab twice to get started"), "调试模式可复现并攻克最棘手的 Bug——连按两次 Shift+Tab 即可开启"],
  ];

  // 2.5 验证 contenteditable 内的已知占位符可翻译，但用户输入的普通英文不被误改
  const editableBox = new MockElement("div", [], { contenteditable: "true" });
  const editablePlaceholder = new MockElement("div");
  editablePlaceholder.appendChild(new MockText("Plan, Build, / for skills, @ for context", editablePlaceholder));
  const editableUserText = new MockElement("p");
  editableUserText.appendChild(new MockText("Settings", editableUserText));
  editableBox.appendChild(editablePlaceholder);
  editableBox.appendChild(editableUserText);
  body.appendChild(editableBox);

  // 3. 必须保留英文的专业术语
  const keepEnglish = [
    addText("MCP"),
    addText("MCPs"),
    addText("MCP Servers"),
    addText("API Keys"),
    addText("API Key"),
    addText("Base URL"),
    addText("LSP"),
  ];

  // 4. 代码块与编辑器内必须跳过
  const editor = new MockElement("div", ["monaco-editor"]);
  const editorText = new MockElement("span");
  editorText.appendChild(new MockText("Settings", editorText));
  editor.appendChild(editorText);
  body.appendChild(editor);

  return {
    body,
    multi1,
    multi2,
    multi3,
    checks,
    keepEnglish,
    editorText,
    editablePlaceholder,
    editableUserText,
  };
}

const dom = buildTestDom();
const sandbox = {
  window: {},
  document: {
    body: dom.body,
    createTreeWalker,
  },
  Node: NodeConst,
  NodeFilter: NodeFilterConst,
  MutationObserver: class {
    observe() {}
  },
  requestAnimationFrame: (fn) => fn(),
  setTimeout: () => {},
};
sandbox.window = sandbox;

vm.runInNewContext(runtimeCode, sandbox);

// 断言 1：多文本节点全部命中翻译，且原始 TextNode 数量完好无损（未被销毁）
assert.equal(dom.multi1.textContent, "控制 Grok Build 启动时恢复哪些窗口");
assert.equal(dom.multi1.childNodes.length, 3);
assert.equal(dom.multi2.textContent, "允许代理无需询问即可切换至 Plan 或 Debug 等模式。关闭时将先询问，15 秒内未回复则跳过。");
assert.equal(dom.multi3.textContent, "匹配这些 Glob 规则的文件将不触发 Grok Build Tab 补全");

// 断言 2：插值节点之后的所有页面节点全部准确翻译（零中断、零回退）
for (const [el, expected] of dom.checks) {
  assert.equal(el.textContent, expected, `节点翻译不匹配: 实际=${el.textContent} 期望=${expected}`);
}

// 断言 3：专业术语保持英文原样
for (const el of dom.keepEnglish) {
  assert.doesNotMatch(el.textContent, /[\u4e00-\u9fff]/, `专业术语不应被翻译: ${el.textContent}`);
}

// 断言 4：代码编辑器内部不被误译，contenteditable 占位符正常翻译且用户正文不被误译
assert.equal(dom.editorText.textContent, "Settings");
assert.equal(dom.editablePlaceholder.textContent, "规划、构建，输入 / 调用技能，@ 添加上下文");
assert.equal(dom.editableUserText.textContent, "Settings");

console.log(
  `[PASS] 桌面端汉化回归测试全部通过！(验证 ${dom.checks.length + 3} 项翻译、${dom.keepEnglish.length} 项专业术语保留、多文本节点防中断与编辑器保护)`
);
