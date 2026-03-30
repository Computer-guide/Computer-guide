let editingProblemId = null;

// ==================== INITIALIZATION ====================
document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    
    // Theme toggle listener
    document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
    
    // Add first solution input by default
    addSolutionField();
    
    // Add solution button listener
    document.getElementById("add-solution-btn").addEventListener("click", addSolutionField);
    
    // Form submission listener
    document.getElementById("add-problem-form").addEventListener("submit", handleFormSubmit);

    // Cancel edit listener
    document.getElementById("cancel-edit-btn").addEventListener("click", cancelEdit);

    // Render problems list initially
    renderAdminProblems();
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

// ==================== ADMIN LOGIC ====================
let solutionCount = 0;

function addSolutionField() {
    solutionCount++;
    const container = document.getElementById("solutions-container");
    
    const div = document.createElement("div");
    div.className = "solution-form-item";
    div.id = `solution-wrapper-${solutionCount}`;
    
    div.innerHTML = `
        <div class="form-group">
            <label>نوع الحل ${solutionCount}</label>
            <select class="form-control solution-type" onchange="handleTypeChange(this, ${solutionCount})" required>
                <option value="text" selected>نص (شرح مكتوب)</option>
                <option value="video">فيديو (رابط YouTube)</option>
            </select>
        </div>
        <div class="form-group" id="solution-content-wrapper-${solutionCount}">
            <label>تفاصيل الحل</label>
            <textarea class="form-control solution-content" rows="2" placeholder="اكتب الحل هنا..." required></textarea>
        </div>
        ${solutionCount > 1 ? `<button type="button" class="remove-solution-btn" onclick="removeSolutionField(${solutionCount})"><i class="fa-solid fa-trash"></i></button>` : ''}
    `;
    
    container.appendChild(div);
}

function removeSolutionField(id) {
    const el = document.getElementById(`solution-wrapper-${id}`);
    if (el) {
        el.remove();
    }
}

// Global function so onclick can access it
window.handleTypeChange = function(selectEl, id) {
    const wrapper = document.getElementById(`solution-content-wrapper-${id}`);
    const type = selectEl.value;
    
    if (type === "video") {
        wrapper.innerHTML = `
            <label>رابط YouTube (مثال: https://www.youtube.com/watch?v=...)</label>
            <input type="url" class="form-control solution-content" placeholder="الصق الرابط هنا..." required>
        `;
    } else {
        wrapper.innerHTML = `
            <label>تفاصيل الحل</label>
            <textarea class="form-control solution-content" rows="2" placeholder="اكتب الحل هنا..." required></textarea>
        `;
    }
};

function handleFormSubmit(e) {
    e.preventDefault();
    
    // Get basic fields
    const title = document.getElementById("problem-title").value.trim();
    const desc = document.getElementById("problem-desc").value.trim();
    const category = document.getElementById("problem-category").value;
    
    // Get solutions
    const solutions = [];
    const solutionItems = document.querySelectorAll(".solution-form-item");
    
    solutionItems.forEach(item => {
        const type = item.querySelector(".solution-type").value;
        const content = item.querySelector(".solution-content").value.trim();
        
        if (content) {
            solutions.push({ type, content });
        }
    });
    
    if (solutions.length === 0) {
        alert("يرجى إضافة حل واحد على الأقل!");
        return;
    }
    
    // Create problem object
    const newProblem = {
        id: editingProblemId ? editingProblemId : 'p_' + Date.now(),
        title: title,
        description: desc,
        category: category,
        solutions: solutions,
        dateAdded: new Date().toISOString()
    };
    
    // Save to LocalStorage
    saveProblem(newProblem, editingProblemId !== null);
    
    // Show Toast
    showToast(editingProblemId ? "تم تعديل المشكلة بنجاح!" : "تم إضافة المشكلة بنجاح!");
    
    // Reset form
    cancelEdit();
}

function saveProblem(problem, isEdit) {
    let problems = JSON.parse(localStorage.getItem("problems")) || [];
    if (isEdit) {
        const index = problems.findIndex(p => p.id === problem.id);
        if (index > -1) {
            problem.dateAdded = problems[index].dateAdded; 
            problems[index] = problem;
        }
    } else {
        problems.unshift(problem);
    }
    localStorage.setItem("problems", JSON.stringify(problems));
    renderAdminProblems();
}

function showToast(msg) {
    const toast = document.getElementById("toast");
    if(msg) {
        toast.innerHTML = `<i class="fa-solid fa-check-circle"></i> ${msg}`;
    }
    toast.classList.add("show");
    
    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// ==================== LIST MANAGEMENT ====================
function renderAdminProblems() {
    const problems = JSON.parse(localStorage.getItem("problems")) || [];
    const listContainer = document.getElementById("admin-problems-list");
    const emptyState = document.getElementById("admin-empty-state");
    
    listContainer.innerHTML = "";
    
    if (problems.length === 0) {
        emptyState.classList.remove("hidden");
    } else {
        emptyState.classList.add("hidden");
        problems.forEach(problem => {
            const row = document.createElement("div");
            row.className = "admin-problem-row";
            
            row.innerHTML = `
                <div class="admin-problem-info">
                    <h4>${problem.title}</h4>
                    <span style="font-size: 0.85rem; color: var(--text-muted); padding: 2px 8px; background: var(--background-color); border-radius: 4px;">
                        ${getCategoryNameAdmin(problem.category)}
                    </span>
                    <span style="font-size: 0.85rem; color: var(--text-muted); margin-right: 10px;">
                        عدد الحلول: ${problem.solutions.length}
                    </span>
                </div>
                <div class="admin-problem-actions">
                    <button type="button" class="btn-icon btn-edit" title="تعديل" onclick="editProblem('${problem.id}')">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button type="button" class="btn-icon btn-delete" title="حذف" onclick="deleteProblem('${problem.id}')">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            `;
            listContainer.appendChild(row);
        });
    }
}

function getCategoryNameAdmin(key) {
    const categories = {
        hardware: "الهاردوير",
        software: "السوفتوير",
        network: "الشبكات",
        performance: "الأداء"
    };
    return categories[key] || "غير محدد";
}

window.deleteProblem = function(id) {
    if (confirm("هل أنت متأكد من أنك تريد حذف هذه المشكلة؟")) {
        let problems = JSON.parse(localStorage.getItem("problems")) || [];
        problems = problems.filter(p => p.id !== id);
        localStorage.setItem("problems", JSON.stringify(problems));
        renderAdminProblems();
        
        if (editingProblemId === id) {
            cancelEdit();
        }
    }
}

window.editProblem = function(id) {
    const problems = JSON.parse(localStorage.getItem("problems")) || [];
    const problem = problems.find(p => p.id === id);
    if (!problem) return;
    
    editingProblemId = id;
    
    document.getElementById("form-title").innerHTML = `<i class="fa-solid fa-pen"></i> تعديل المشكلة`;
    document.getElementById("submit-btn").innerHTML = `<i class="fa-solid fa-save"></i> تحديث المشكلة`;
    document.getElementById("cancel-edit-btn").classList.remove("hidden");
    
    document.getElementById("problem-title").value = problem.title;
    document.getElementById("problem-desc").value = problem.description;
    document.getElementById("problem-category").value = problem.category;
    
    document.getElementById("solutions-container").innerHTML = "";
    solutionCount = 0;
    
    problem.solutions.forEach((sol, index) => {
        addSolutionField();
        const typeSelect = document.querySelector(`#solution-wrapper-${solutionCount} .solution-type`);
        typeSelect.value = sol.type;
        handleTypeChange(typeSelect, solutionCount);
        const contentInput = document.querySelector(`#solution-wrapper-${solutionCount} .solution-content`);
        contentInput.value = sol.content;
    });
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cancelEdit() {
    editingProblemId = null;
    
    document.getElementById("add-problem-form").reset();
    document.getElementById("form-title").innerHTML = `<i class="fa-solid fa-plus-circle"></i> إضافة مشكلة جديدة`;
    document.getElementById("submit-btn").innerHTML = `<i class="fa-solid fa-save"></i> حفظ المشكلة`;
    document.getElementById("cancel-edit-btn").classList.add("hidden");
    
    document.getElementById("solutions-container").innerHTML = "";
    solutionCount = 0;
    addSolutionField();
}
