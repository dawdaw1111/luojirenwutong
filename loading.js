// 加载动画管理
class LoadingManager {
  constructor() {
    this.loadingOverlay = null;
    this.init();
  }

  init() {
    // 监听页面加载事件
    window.addEventListener("load", () => {
      this.hideLoading();
    });

    // 监听页面开始加载事件
    window.addEventListener("beforeunload", () => {
      this.showLoading();
    });

    // 为所有链接添加点击事件，显示加载动画
    this.bindLinkEvents();
  }

  bindLinkEvents() {
    // 为所有<a>标签添加点击事件
    document.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", (e) => {
        // 只处理内部链接
        if (
          link.href.startsWith(window.location.origin) &&
          link.href !== window.location.href
        ) {
          this.showLoading();
        }
      });
    });

    // 为所有按钮添加点击事件，检查是否有跳转行为
    document.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", (e) => {
        // 检查按钮是否有onclick事件包含跳转代码
        if (button.onclick) {
          const onclickCode = button.onclick.toString();
          if (
            onclickCode.includes("location.href") ||
            onclickCode.includes("window.location") ||
            onclickCode.includes("navigate")
          ) {
            this.showLoading();
          }
        }
      });
    });
  }

  showLoading() {
    // 创建加载动画元素（如果不存在）
    if (!this.loadingOverlay) {
      this.createLoadingOverlay();
    }

    // 显示加载动画
    this.loadingOverlay.classList.add("active");
  }

  hideLoading() {
    if (this.loadingOverlay) {
      this.loadingOverlay.classList.remove("active");
    }
  }

  createLoadingOverlay() {
    // 创建加载动画元素
    this.loadingOverlay = document.createElement("div");
    this.loadingOverlay.className = "loading-overlay";
    this.loadingOverlay.innerHTML = `
      <div class="loading-container">
        <div class="loading-spinner"></div>
        <div class="loading-text">加载中...</div>
      </div>
    `;

    // 添加到页面中
    document.body.appendChild(this.loadingOverlay);
  }
}

// 初始化加载动画管理
let loadingManager = null;
document.addEventListener("DOMContentLoaded", () => {
  loadingManager = new LoadingManager();
});
