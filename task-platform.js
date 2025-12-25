// 任务平台应用
class TaskPlatform {
  constructor() {
    // 任务数据，将从CSV文件读取
    this.tasks = [];
    this.currentFilter = "all";
    this.searchKeyword = "";
    this.currentSort = "newest";
    this.currentPage = 1;
    this.tasksPerPage = 11;

    this.init();
  }

  init() {
    // 获取DOM元素
    this.searchInput = document.getElementById("searchInput");
    this.searchBtn = document.getElementById("searchBtn");
    this.clearSearchBtn = document.getElementById("clearSearchBtn");
    this.categoryList = document.getElementById("categoryList");
    this.sortSelect = document.getElementById("sortSelect");
    this.taskList = document.getElementById("taskList");
    this.taskCount = document.getElementById("taskCount");

    // 绑定事件
    this.bindEvents();

    // 从CSV文件读取数据
    this.loadTasksFromCSV();
  }

  // 从CSV文件加载任务数据
  loadTasksFromCSV() {
    fetch("data/商单信息统计.csv")
      .then((response) => response.text())
      .then((csvText) => {
        this.tasks = this.parseCSV(csvText);
        this.render();
      })
      .catch((error) => {
        console.error("读取CSV文件失败:", error);
        // 如果读取失败，使用默认数据
        this.tasks = this.getDefaultTasks();
        this.render();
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

  // 默认任务数据，用于CSV读取失败时
  getDefaultTasks() {
    return [
      {
        id: 1,
        title: "企业网站开发",
        price: 8000,
        unit: "元",
        category: "development",
        description:
          "需要开发一个响应式企业网站，包含首页、产品展示、关于我们、联系我们等页面，要求使用现代设计风格。",
        tags: ["网站开发", "响应式设计", "企业网站"],
        time: "2小时前",
        bids: 12,
        status: "ongoing",
      },
      {
        id: 2,
        title: "Logo设计",
        price: 1500,
        unit: "元",
        category: "design",
        description:
          "为新成立的科技公司设计Logo，要求简洁、现代，符合公司科技感定位。",
        tags: ["Logo设计", "品牌设计", "科技公司"],
        time: "5小时前",
        bids: 8,
        status: "ongoing",
      },
    ];
  }

  bindEvents() {
    // 搜索事件
    this.searchBtn.addEventListener("click", () => this.handleSearch());
    this.searchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        this.handleSearch();
      }
    });

    // 实时搜索
    this.searchInput.addEventListener("input", () => {
      this.handleSearch();
      this.toggleClearButton();
    });

    // 清空搜索
    this.clearSearchBtn.addEventListener("click", () => {
      this.clearSearch();
    });

    // 分类筛选事件
    this.categoryList.addEventListener("click", (e) => {
      if (e.target.classList.contains("category-item")) {
        this.handleCategoryFilter(e.target);
      }
    });

    // 排序事件
    this.sortSelect.addEventListener("change", (e) => {
      this.currentSort = e.target.value;
      this.render();
    });
  }

  handleSearch() {
    this.searchKeyword = this.searchInput.value.trim();
    this.currentPage = 1; // 重置页码
    this.render();
  }

  // 清空搜索
  clearSearch() {
    this.searchInput.value = "";
    this.searchKeyword = "";
    this.currentPage = 1; // 重置页码
    this.toggleClearButton();
    this.render();
  }

  // 切换清空按钮显示/隐藏
  toggleClearButton() {
    if (this.searchInput.value.trim()) {
      this.clearSearchBtn.style.display = "flex";
    } else {
      this.clearSearchBtn.style.display = "none";
    }
  }

  handleCategoryFilter(target) {
    // 更新分类状态
    document.querySelectorAll(".category-item").forEach((item) => {
      item.classList.remove("active");
    });
    target.classList.add("active");

    // 设置当前筛选条件
    this.currentFilter = target.dataset.category;
    this.currentPage = 1; // 重置页码
    this.render();
  }

  // 获取筛选和排序后的任务列表
  getFilteredAndSortedTasks() {
    let filteredTasks = [...this.tasks];

    // 分类筛选
    if (this.currentFilter !== "all") {
      filteredTasks = filteredTasks.filter(
        (task) => task.category === this.currentFilter
      );
    }

    // 搜索筛选
    if (this.searchKeyword) {
      const keyword = this.searchKeyword.toLowerCase();
      filteredTasks = filteredTasks.filter(
        (task) =>
          task.title.toLowerCase().includes(keyword) ||
          task.description.toLowerCase().includes(keyword) ||
          task.tags.some((tag) => tag.toLowerCase().includes(keyword))
      );
    }

    // 排序
    switch (this.currentSort) {
      case "price-asc":
        filteredTasks.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        filteredTasks.sort((a, b) => b.price - a.price);
        break;
      case "newest":
      default:
        // 按时间排序（模拟数据已按时间排序）
        break;
    }

    return filteredTasks;
  }

  // 获取分页后的任务列表
  getPagedTasks() {
    const filteredTasks = this.getFilteredAndSortedTasks();
    const startIndex = (this.currentPage - 1) * this.tasksPerPage;
    const endIndex = startIndex + this.tasksPerPage;
    return filteredTasks.slice(startIndex, endIndex);
  }

  // 获取总页数
  getTotalPages() {
    const filteredTasks = this.getFilteredAndSortedTasks();
    return Math.ceil(filteredTasks.length / this.tasksPerPage);
  }

  // 渲染任务列表
  render() {
    const filteredTasks = this.getFilteredAndSortedTasks();
    const pagedTasks = this.getPagedTasks();
    const totalPages = this.getTotalPages();

    // 更新任务数量
    this.taskCount.innerHTML = `共 <strong>${filteredTasks.length}</strong> 个任务`;

    // 清空任务列表
    this.taskList.innerHTML = "";

    // 检查是否有任务
    if (filteredTasks.length === 0) {
      // 渲染空白提示页面
      this.taskList.innerHTML = `
        <div class="empty-tasks">
          <div class="empty-tasks-content">
            <div class="empty-tasks-icon">📋</div>
            <h3>当前分类暂无任务</h3>
            <p>抱歉，该分类下没有找到任何任务</p>
            <button class="btn btn-primary" onclick="window.location.reload()">刷新页面</button>
          </div>
        </div>
      `;
    } else {
      // 渲染任务卡片
      pagedTasks.forEach((task) => {
        const taskCard = this.createTaskCard(task);
        this.taskList.appendChild(taskCard);
      });
    }

    // 渲染分页控件
    this.renderPagination(totalPages);
  }

  // 渲染分页控件
  renderPagination(totalPages) {
    const pagination = document.querySelector(".pagination");
    if (!pagination) return;

    pagination.innerHTML = "";

    // 上一页按钮
    const prevBtn = document.createElement("button");
    prevBtn.className = "page-btn";
    prevBtn.textContent = "上一页";
    prevBtn.disabled = this.currentPage === 1;
    prevBtn.addEventListener("click", () =>
      this.changePage(this.currentPage - 1)
    );
    pagination.appendChild(prevBtn);

    // 页码按钮
    for (let i = 1; i <= totalPages; i++) {
      const pageBtn = document.createElement("button");
      pageBtn.className = `page-btn ${i === this.currentPage ? "active" : ""}`;
      pageBtn.textContent = i;
      pageBtn.addEventListener("click", () => this.changePage(i));
      pagination.appendChild(pageBtn);
    }

    // 下一页按钮
    const nextBtn = document.createElement("button");
    nextBtn.className = "page-btn";
    nextBtn.textContent = "下一页";
    nextBtn.disabled = this.currentPage === totalPages;
    nextBtn.addEventListener("click", () =>
      this.changePage(this.currentPage + 1)
    );
    pagination.appendChild(nextBtn);
  }

  // 切换页码
  changePage(page) {
    const totalPages = this.getTotalPages();
    if (page < 1 || page > totalPages) return;

    this.currentPage = page;
    this.render();

    // 将焦点聚焦到第一个任务卡片
    setTimeout(() => {
      const firstTaskCard = document.querySelector(".task-card");
      if (firstTaskCard) {
        firstTaskCard.focus();
      }
    }, 0);
  }

  // 创建任务卡片
  createTaskCard(task) {
    // 高亮搜索结果
    const highlightText = (text) => {
      if (!this.searchKeyword) return text;
      const regex = new RegExp(`(${this.searchKeyword})`, "gi");
      return text.replace(regex, "<span class='highlight'>$1</span>");
    };

    const div = document.createElement("div");
    div.className = "task-card";
    div.tabIndex = 0;
    div.innerHTML = `
            <div class="task-card-header">
                <div>
                    <h3 class="task-title">${highlightText(task.title)}</h3>
                    <div class="task-meta">
                        <span class="task-meta-item">
                            <i class="icon-category"></i>
                            ${this.getCategoryName(task.category)}
                        </span>
                        <span class="task-meta-item">
                            <i class="icon-bids"></i>
                            ${task.bids}人投标
                        </span>
                    </div>
                </div>
                <div class="task-price">
                ${task.price}${task.unit}
            </div>
            </div>
            <p class="task-description">${highlightText(task.description)}</p>
            <div class="task-tags">
                ${task.tags
                  .map(
                    (tag) =>
                      `<span class="task-tag">${highlightText(tag)}</span>`
                  )
                  .join("")}
            </div>
            <div class="task-footer">
                <span class="task-time">发布时间：${task.time}</span>
                <div class="task-bid">
                    <span>已有</span>
                    <span class="task-bid-count">${task.bids}</span>
                    <span>人投标</span>
                </div>
            </div>
        `;

    // 添加点击事件
    div.addEventListener("click", () => {
      this.handleTaskClick(task);
    });

    return div;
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

  // 处理任务卡片点击
  handleTaskClick(task) {
    // 跳转到任务详情页
    window.location.href = `task-detail.html?id=${task.id}`;
  }
}

// 初始化应用
document.addEventListener("DOMContentLoaded", () => {
  new TaskPlatform();
});
