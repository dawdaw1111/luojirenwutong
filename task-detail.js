// 任务详情页应用
class TaskDetail {
  constructor() {
    this.tasks = [];
    this.taskId = null;
    this.init();
  }

  init() {
    // 从URL参数中获取任务ID
    this.taskId = this.getTaskIdFromUrl();
    if (!this.taskId) {
      this.showError("无效的任务ID");
      return;
    }

    // 从CSV文件读取数据
    this.loadTasksFromCSV();
  }

  // 从URL参数中获取任务ID
  getTaskIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get("id");
    return id ? parseInt(id) : null;
  }

  // 从CSV文件加载任务数据
  loadTasksFromCSV() {
    fetch("data/商单信息统计.csv")
      .then((response) => response.text())
      .then((csvText) => {
        this.tasks = this.parseCSV(csvText);
        this.renderTaskDetail();
      })
      .catch((error) => {
        console.error("读取CSV文件失败:", error);
        this.showError("加载任务数据失败");
      });
  }

  // 解析CSV文本
  parseCSV(csvText) {
    const lines = csvText.trim().split("\n");
    const headers = lines[0].split(",");
    const tasks = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",");
      const task = {};

      task.id = parseInt(values[0]);
      task.title = values[1];
      task.category = this.getCategoryFromType(values[2]);
      task.status = values[3] === "已完成" ? "completed" : "ongoing";
      task.type = values[2]; // 添加需求类型

      // 保存预算范围
      task.price = values[4];
      task.unit = "元";

      task.time = this.formatTime(values[5]);
      task.description = `项目进度：${values[6]}，需求类型：${values[2]}`;
      task.tags = [values[7]];
      task.bids = Math.floor(Math.random() * 20) + 1;

      tasks.push(task);
    }

    return tasks;
  }

  // 根据需求类型获取分类
  getCategoryFromType(type) {
    const typeMap = {
      电商数据: "marketing",
      刷评论: "marketing",
      期末作业: "writing",
      全栈开发: "development",
      爬虫: "development",
      课程设计: "writing",
      视频爬虫: "development",
      测试类: "other",
    };
    return typeMap[type] || "other";
  }

  // 格式化时间
  formatTime(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    // 如果距离今天超过一周，显示"一周前"，否则显示原始时间
    if (diffDays >= 7) {
      return "一周前";
    } else {
      // 返回原始时间格式（YYYY-MM-DD）
      return dateStr;
    }
  }

  // 获取分类名称
  getCategoryName(category) {
    const categoryMap = {
      design: "设计策划",
      development: "程序开发",
      marketing: "营销推广",
      writing: "文案写作",
      video: "视频制作",
      other: "其他服务",
    };
    return categoryMap[category] || "其他服务";
  }

  // 获取任务状态名称
  getStatusName(status) {
    const statusMap = {
      ongoing: "进行中",
      completed: "已完成",
    };
    return statusMap[status] || "未知状态";
  }

  // 渲染任务详情
  renderTaskDetail() {
    // 根据ID查找任务
    const task = this.tasks.find((task) => task.id === this.taskId);
    if (!task) {
      this.showError("未找到该任务");
      return;
    }

    // 渲染任务标题
    document.getElementById("taskTitle").textContent = task.title;

    // 渲染任务价格
    document.getElementById(
      "taskPrice"
    ).innerHTML = `${task.price}<span>${task.unit}</span>`;

    // 渲染任务分类
    document.getElementById("taskCategory").textContent = this.getCategoryName(
      task.category
    );

    // 渲染发布时间
    document.getElementById("taskTime").textContent = task.time;

    // 渲染投标人数
    document.getElementById("taskBids").textContent = `${task.bids}人`;

    // 渲染任务状态
    document.getElementById("taskStatus").textContent = this.getStatusName(
      task.status
    );

    // 渲染预算范围
    document.getElementById(
      "taskBudget"
    ).textContent = `${task.price}${task.unit}`;

    // 渲染需求类型
    document.getElementById("taskType").textContent = task.type || "未指定";

    // 渲染任务描述
    document.getElementById("taskDescription").textContent = task.description;

    // 渲染任务标签
    const tagsContainer = document.getElementById("taskTags");
    tagsContainer.innerHTML = task.tags
      .map((tag) => `<span class="detail-tag">${tag}</span>`)
      .join("");

    // 渲染相关任务
    this.renderRelatedTasks(task);
  }

  // 渲染相关任务
  renderRelatedTasks(currentTask) {
    // 排除当前任务，从剩余任务中随机选择3个
    const otherTasks = this.tasks.filter((task) => task.id !== this.taskId);
    const relatedTasks = this.getRandomTasks(otherTasks, 3);

    const relatedTasksContainer = document.getElementById("relatedTasks");

    if (relatedTasks.length === 0) {
      relatedTasksContainer.innerHTML = `<div class="related-tasks-placeholder"><p>暂无相关任务推荐</p></div>`;
      return;
    }

    // 生成相关任务HTML
    const relatedTasksHTML = relatedTasks
      .map(
        (task) => `
      <div class="related-task-item">
        <a href="task-detail.html?id=${task.id}" class="related-task-link">
          <h4 class="related-task-title">${task.title}</h4>
          <div class="related-task-meta">
            <span class="related-task-price">${task.price}${task.unit}</span>
            <span class="related-task-category">${this.getCategoryName(
              task.category
            )}</span>
            <span class="related-task-bids">${task.bids}人投标</span>
          </div>
        </a>
      </div>
    `
      )
      .join("");

    relatedTasksContainer.innerHTML = `
      <div class="related-tasks-list">
        ${relatedTasksHTML}
      </div>
    `;
  }

  // 从数组中随机选择指定数量的元素
  getRandomTasks(tasks, count) {
    const shuffled = [...tasks].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  // 显示错误信息
  showError(message) {
    // 清空现有内容
    const container = document.querySelector(".task-detail-container");
    container.innerHTML = `
      <div class="empty-tasks">
        <div class="empty-tasks-content">
          <div class="empty-tasks-icon">❌</div>
          <h3>${message}</h3>
          <p>抱歉，无法找到您请求的任务</p>
          <button class="btn btn-primary" onclick="window.location.href='task-platform.html'">返回任务列表</button>
        </div>
      </div>
    `;
  }
}

// 初始化应用
document.addEventListener("DOMContentLoaded", () => {
  new TaskDetail();
});
