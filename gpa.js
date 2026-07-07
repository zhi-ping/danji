// 复旦教务绩点精确计算
// 用法：成绩页面 F12 → Console → 粘贴运行
// 或保存为书签：新建书签，网址填 javascript: 开头的压缩版

(function () {
  const courses = [];

  document.querySelectorAll('.student-grade-table tbody tr').forEach(row => {
    // 跳过被学期筛选隐藏的行
    if (row.offsetParent === null) return;

    const credit = row.querySelector('.cell-credits');
    const gp = row.querySelector('.cell-gp');
    const name = row.querySelector('.cell-course-name');
    const grade = row.querySelector('.cell-grade');

    if (!credit || !gp) return;
    const gpa = parseFloat(gp.textContent.trim());
    if (isNaN(gpa)) return; // P/F 课程绩点显示 --

    const c = parseFloat(credit.textContent.trim());
    courses.push({
      name: name ? name.textContent.trim() : '',
      grade: grade ? grade.textContent.trim() : '',
      credit: c,
      gp: gpa
    });
  });

  if (courses.length === 0) {
    alert('未找到成绩数据，请确认在成绩单页面。');
    return;
  }

  const totalWeighted = courses.reduce((s, x) => s + x.gp * x.credit, 0);
  const totalCredits = courses.reduce((s, x) => s + x.credit, 0);
  const preciseGPA = totalWeighted / totalCredits;

  // 按学期分组
  const sections = [];
  document.querySelectorAll('.student-grade-table').forEach(table => {
    // 往上找到包含学期标题的容器
    let el = table.parentElement;
    while (el && !el.querySelector('.semesterName')) el = el.parentElement;
    const sem = el?.querySelector('.semesterName')?.textContent.trim() || '';

    let semWeighted = 0, semCredits = 0;
    table.querySelectorAll('tbody tr').forEach(row => {
      if (row.offsetParent === null) return;
      const c = parseFloat(row.querySelector('.cell-credits')?.textContent?.trim());
      const g = parseFloat(row.querySelector('.cell-gp')?.textContent?.trim());
      if (!isNaN(c) && !isNaN(g)) { semWeighted += c * g; semCredits += c; }
    });
    if (semCredits > 0) sections.push({ name: sem, weighted: semWeighted, credits: semCredits });
  });

  // 输出
  console.log('%c══════════════════════════', 'color:#999');
  console.log('%c各学期绩点', 'font-size:18px;font-weight:bold');

  sections.forEach(s => {
    const g = s.weighted / s.credits;
    console.log(`  ${s.name || '未命名学期'}: ${g.toFixed(6)}`);
  });

  console.log(
    `%c总平均绩点: ${preciseGPA.toFixed(6)}`,
    'font-size:20px;font-weight:bold;padding:8px 0'
  );
  console.log('%c══════════════════════════', 'color:#999');

})();
