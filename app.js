// ==================== DEFAULT DATA ====================
const defaultProblems = [
    {
        id: "p1",
        title: "الشاشة الزرقاء (Blue Screen of Death)",
        category: "hardware",
        description: "يظهر خطأ شاشة زرقاء فجأة أثناء العمل ويقوم الجهاز بإعادة التشغيل.",
        solutions: [
            { type: "text", content: "قم بتحديث تعريفات كارت الشاشة (GPU) واللوحة الأم." },
            { type: "text", content: "تأكد من تركيب الرامات (RAM) بشكل جيد وأنه لا توجد أتربة على السنون." },
            { type: "video", content: "https://www.youtube.com/embed/dQw4w9WgXcQ" } // dummy link, ideally a real fix video
        ],
        dateAdded: new Date().toISOString()
    },
    {
        id: "p2",
        title: "بطء شديد في أداء الويندوز",
        category: "performance",
        description: "الجهاز يستغرق وقتاً طويلاً للإقلاع وتطبيقات النظام تفتح ببطء شديد.",
        solutions: [
            { type: "text", content: "قم بتعطيل البرامج غير الضرورية من بدء التشغيل (Startup) عبر Task Manager." },
            { type: "text", content: "قم بتنظيف القرص الصلب (Disk Cleanup) وحذف الملفات المؤقتة (%temp%)." }
        ],
        dateAdded: new Date().toISOString()
    },
    {
        id: "p3",
        title: "انقطاع شبكة الواي فاي باستمرار",
        category: "network",
        description: "الإنترنت ينفصل بشكل متكرر دون سبب واضح من الروتر.",
        solutions: [
            { type: "text", content: "قم بتحديث تعريف كارت الشبكة اللاسلكي من موقع الشركة المصنعة." },
            { type: "video", content: "https://www.youtube.com/embed/Zz_8N6x17H8" } // dummy link
        ],
        dateAdded: new Date().toISOString()
    }
];

// ==================== INITIALIZATION ====================
document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initData();
    
    // Simulate initial loading for effect
    setTimeout(() => {
        document.getElementById("loader").classList.add("hidden");
        document.getElementById("problems-container").classList.remove("hidden");
        renderProblems();
    }, 800);

    // Event Listeners
    document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
    document.getElementById("search-input").addEventListener("input", handleSearch);
    
    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.addEventListener("click", handleFilter);
    });
});

// ==================== THEME MANAGEMENT ====================
function initTheme() {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
        document.body.setAttribute("data-theme", "dark");
        document.querySelector("#theme-toggle i").className = "fa-solid fa-sun";
    }
}

function toggleTheme() {
    const isDark = document.body.getAttribute("data-theme") === "dark";
    if (isDark) {
        document.body.removeAttribute("data-theme");
        localStorage.setItem("theme", "light");
        document.querySelector("#theme-toggle i").className = "fa-solid fa-moon";
    } else {
        document.body.setAttribute("data-theme", "dark");
        localStorage.setItem("theme", "dark");
        document.querySelector("#theme-toggle i").className = "fa-solid fa-sun";
    }
}

// ==================== DATA MANAGEMENT ====================
function initData() {
    if (!localStorage.getItem("problems")) {
        localStorage.setItem("problems", JSON.stringify(defaultProblems));
    }
}

function getProblems() {
    return JSON.parse(localStorage.getItem("problems")) || [];
}

// ==================== UI RENDERING ====================
function getCategoryName(key) {
    const categories = {
        hardware: "الهاردوير",
        software: "السوفتوير",
        network: "الشبكات",
        performance: "الأداء"
    };
    return categories[key] || "غير محدد";
}

function createYouTubeIframe(url) {
    // Try to handle regular youtube links and turn them into embed format
    let embedUrl = url;
    if (url.includes("watch?v=")) {
        embedUrl = url.replace("watch?v=", "embed/");
    } else if (url.includes("youtu.be/")) {
        embedUrl = url.replace("youtu.be/", "youtube.com/embed/");
    }
    
    return `<div class="video-wrapper">
                <iframe src="${embedUrl}" title="YouTube video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
            </div>`;
}

function createProblemCard(problem) {
    const card = document.createElement('div');
    card.className = 'problem-card';
    card.dataset.category = problem.category;
    
    const catClass = `cat-${problem.category}`;
    const catName = getCategoryName(problem.category);

    let solutionsHTML = problem.solutions.map((sol, index) => {
        let contentHTML = sol.type === 'video' 
            ? createYouTubeIframe(sol.content)
            : `<p class="solution-text">${sol.content}</p>`;

        let iconClass = sol.type === 'video' ? 'fa-brands fa-youtube' : 'fa-solid fa-check-circle';

        return `
            <div class="solution-item">
                <h4 class="solution-title"><i class="${iconClass}"></i> الحل ${index + 1}</h4>
                ${contentHTML}
            </div>
        `;
    }).join("");

    card.innerHTML = `
        <div class="problem-header">
            <div class="problem-info">
                <span class="cat-badge ${catClass}">${catName}</span>
                <h3 class="problem-title">${problem.title}</h3>
                <p class="problem-desc">${problem.description}</p>
            </div>
            <i class="fa-solid fa-chevron-down toggle-icon"></i>
        </div>
        <div class="problem-body">
            <div class="problem-content solutions-list">
                ${solutionsHTML}
            </div>
        </div>
    `;

    // Accordion functionality
    const header = card.querySelector('.problem-header');
    const body = card.querySelector('.problem-body');
    
    header.addEventListener('click', () => {
        const isActive = card.classList.contains('active');
        
        // Close all other open cards if desired (optional)
        document.querySelectorAll('.problem-card.active').forEach(c => {
            if(c !== card) {
                c.classList.remove('active');
                c.querySelector('.problem-body').style.maxHeight = null;
            }
        });

        if (!isActive) {
            card.classList.add('active');
            body.style.maxHeight = body.scrollHeight + "px"; // scrollHeight gets the height of inner content
        } else {
            card.classList.remove('active');
            body.style.maxHeight = null;
        }
    });

    return card;
}

function renderProblems(filter = "all", searchQuery = "") {
    const container = document.getElementById("problems-container");
    const emptyState = document.getElementById("empty-state");
    container.innerHTML = "";
    
    const problems = getProblems();
    
    const filtered = problems.filter(p => {
        const matchesCat = (filter === "all") || (p.category === filter);
        const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              p.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
        emptyState.classList.remove("hidden");
    } else {
        emptyState.classList.add("hidden");
        filtered.forEach(p => {
            container.appendChild(createProblemCard(p));
        });
    }
}

// ==================== SEARCH & FILTER ====================
function handleSearch(e) {
    const query = e.target.value.trim();
    const activeFilterBtn = document.querySelector(".filter-btn.active");
    const filter = activeFilterBtn ? activeFilterBtn.dataset.filter : "all";
    
    renderProblems(filter, query);
}

function handleFilter(e) {
    // Remove active from all
    document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
    
    // Add to clicked
    const btn = e.currentTarget;
    btn.classList.add("active");
    
    const filter = btn.dataset.filter;
    const searchInput = document.getElementById("search-input").value.trim();
    
    renderProblems(filter, searchInput);
}
