(function () {
  const data = Array.isArray(window.AUTHOR_DATA) ? window.AUTHOR_DATA : [];
  const termData = Array.isArray(window.TERM_DATA) ? window.TERM_DATA : [];

  const els = {
    authorMode: document.getElementById("author-mode"),
    termMode: document.getElementById("term-mode"),
    authorQuiz: document.getElementById("author-quiz"),
    termQuiz: document.getElementById("term-quiz"),
    authorScore: document.getElementById("author-score"),
    authorToWork: document.getElementById("author-to-work"),
    workToAuthor: document.getElementById("work-to-author"),
    questionPrompt: document.getElementById("question-prompt"),
    authorName: document.getElementById("author-name"),
    authorNameZh: document.getElementById("author-name-zh"),
    options: document.getElementById("options"),
    feedback: document.getElementById("feedback"),
    next: document.getElementById("next-question"),
    optionCount: document.getElementById("option-count"),
    showChinese: document.getElementById("show-chinese"),
    autoNext: document.getElementById("auto-next"),
    answered: document.getElementById("answered-count"),
    correct: document.getElementById("correct-count"),
    accuracy: document.getElementById("accuracy-rate"),
    termProgress: document.getElementById("term-progress"),
    termAnswered: document.getElementById("term-answered"),
    termName: document.getElementById("term-name"),
    termNameZh: document.getElementById("term-name-zh"),
    termAnswer: document.getElementById("term-answer"),
    termFeedback: document.getElementById("term-feedback"),
    submitTerm: document.getElementById("submit-term"),
    nextTerm: document.getElementById("next-term"),
    restartTerms: document.getElementById("restart-terms")
  };

  const autoNextDelay = 5000;
  let currentQuestion = null;
  let hasAnswered = false;
  let selectedOptionIndex = null;
  let autoNextTimer = null;
  let answeredCount = 0;
  let correctCount = 0;
  let activeMode = "author";
  let authorQuestionMode = "author-to-work";
  let termDeck = [];
  let termIndex = 0;
  let termSubmitted = false;
  let termAnsweredCount = 0;

  function randomItem(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  function shuffle(items) {
    const result = [...items];

    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }

  function authorsWithWorks() {
    return data.filter((author) => Array.isArray(author.works) && author.works.length > 0);
  }

  function allWorksExcept(author) {
    return data
      .filter((item) => item !== author)
      .flatMap((item) =>
        (item.works || []).map((work) => ({
          ...work,
          author_en: item.author_en,
          author_zh: item.author_zh,
          isCorrect: false
        }))
      );
  }

  function createQuestion() {
    if (authorQuestionMode === "work-to-author") {
      return createWorkToAuthorQuestion();
    }

    return createAuthorToWorkQuestion();
  }

  function createAuthorToWorkQuestion() {
    const validAuthors = authorsWithWorks();

    if (validAuthors.length === 0) {
      return null;
    }

    const author = randomItem(validAuthors);
    const correctWork = {
      ...randomItem(author.works),
      author_en: author.author_en,
      author_zh: author.author_zh,
      isCorrect: true
    };

    const requestedCount = Number(els.optionCount.value) || 4;
    const distractorCount = Math.max(0, requestedCount - 1);
    const distractors = shuffle(allWorksExcept(author)).slice(0, distractorCount);
    const options = shuffle([correctWork, ...distractors]);

    return {
      mode: "author-to-work",
      author,
      correct: correctWork,
      options
    };
  }

  function createWorkToAuthorQuestion() {
    const validAuthors = authorsWithWorks();

    if (validAuthors.length === 0) {
      return null;
    }

    const author = randomItem(validAuthors);
    const work = randomItem(author.works);
    const correctAuthor = {
      author_en: author.author_en,
      author_zh: author.author_zh,
      isCorrect: true
    };
    const requestedCount = Number(els.optionCount.value) || 4;
    const distractorCount = Math.max(0, requestedCount - 1);
    const distractors = shuffle(
      validAuthors
        .filter((item) => item !== author)
        .map((item) => ({
          author_en: item.author_en,
          author_zh: item.author_zh,
          isCorrect: false
        }))
    ).slice(0, distractorCount);
    const options = shuffle([correctAuthor, ...distractors]);

    return {
      mode: "work-to-author",
      author,
      work,
      correct: correctAuthor,
      options
    };
  }

  function renderScore() {
    const rate = answeredCount === 0 ? 0 : Math.round((correctCount / answeredCount) * 100);
    els.answered.textContent = String(answeredCount);
    els.correct.textContent = String(correctCount);
    els.accuracy.textContent = `${rate}%`;
  }

  function setFeedback(message, type) {
    els.feedback.className = `feedback${type ? ` is-${type}` : ""}`;
    els.feedback.innerHTML = message;
  }

  function renderQuestion() {
    clearAutoNextTimer();
    currentQuestion = createQuestion();
    hasAnswered = false;
    selectedOptionIndex = null;
    renderCurrentQuestion();
  }

  function renderCurrentQuestion() {
    els.options.innerHTML = "";

    if (!currentQuestion) {
      els.authorName.textContent = "没有可用题目";
      els.authorNameZh.textContent = "请检查 data.js 或 data.json 是否包含作品数据。";
      setFeedback("", "");
      els.next.disabled = true;
      return;
    }

    if (currentQuestion.mode === "work-to-author") {
      els.questionPrompt.textContent = "请选择这部作品的作者";
      els.authorName.textContent = currentQuestion.work.title_en || "";
      els.authorNameZh.textContent = shouldShowChinese() ? currentQuestion.work.title_zh || "" : "";
    } else {
      els.questionPrompt.textContent = "请选择这位作家的作品";
      els.authorName.textContent = currentQuestion.author.author_en;
      els.authorNameZh.textContent = shouldShowChinese() ? currentQuestion.author.author_zh || "" : "";
    }

    if (!hasAnswered) {
      setFeedback("选择一个作品后会显示答案。", "");
    }

    els.next.disabled = false;

    currentQuestion.options.forEach((option, index) => {
      const button = document.createElement("button");
      button.className = "option-button";
      button.type = "button";
      button.dataset.index = String(index);
      button.innerHTML = renderOptionContent(option);
      button.addEventListener("click", () => handleAnswer(button, option));

      if (hasAnswered) {
        button.disabled = true;

        if (option.isCorrect) {
          button.classList.add("correct");
        }

        if (selectedOptionIndex === index && !option.isCorrect) {
          button.classList.add("wrong");
        }
      }

      els.options.appendChild(button);
    });
  }

  function handleAnswer(button, option) {
    if (hasAnswered || !currentQuestion) {
      return;
    }

    hasAnswered = true;
    selectedOptionIndex = Number(button.dataset.index);
    answeredCount += 1;

    if (option.isCorrect) {
      correctCount += 1;
    }

    renderCurrentQuestion();
    setAnswerFeedback(option.isCorrect);
    renderScore();
    scheduleAutoNext();
  }

  function renderOptionContent(option) {
    if (currentQuestion && currentQuestion.mode === "work-to-author") {
      const chinese = shouldShowChinese()
        ? `<span class="option-title-zh">${escapeHtml(option.author_zh || "")}</span>`
        : "";

      return `
        <span class="option-title-en">${escapeHtml(option.author_en || "")}</span>
        ${chinese}
      `;
    }

    const chinese = shouldShowChinese()
      ? `<span class="option-title-zh">${escapeHtml(option.title_zh || "")}</span>`
      : "";
    const sourceAuthor =
      hasAnswered && !option.isCorrect
        ? `<span class="option-author">作者：${formatAuthorName(option)}</span>`
        : "";

    return `
      <span class="option-title-en">${escapeHtml(option.title_en || "")}</span>
      ${chinese}
      ${sourceAuthor}
    `;
  }

  function formatWorkTitle(work) {
    if (!shouldShowChinese()) {
      return escapeHtml(work.title_en || "");
    }

    return `${escapeHtml(work.title_en || "")} / ${escapeHtml(work.title_zh || "")}`;
  }

  function formatAuthorName(work) {
    if (!shouldShowChinese() || !work.author_zh) {
      return escapeHtml(work.author_en || "");
    }

    return `${escapeHtml(work.author_en || "")} / ${escapeHtml(work.author_zh)}`;
  }

  function shouldShowChinese() {
    return els.showChinese.checked;
  }

  function setAnswerFeedback(wasCorrect) {
    const answerText =
      currentQuestion.mode === "work-to-author"
        ? formatAuthorName(currentQuestion.correct)
        : formatWorkTitle(currentQuestion.correct);
    const autoNextText = els.autoNext.checked ? "3 秒后自动进入下一题。" : "";
    const message = wasCorrect
      ? `答对了。<strong>${answerText}</strong>${autoNextText}`
      : `答错了，正确答案是 <strong>${answerText}</strong>。${autoNextText}`;

    setFeedback(message, wasCorrect ? "correct" : "wrong");
  }

  function scheduleAutoNext() {
    clearAutoNextTimer();

    if (!els.autoNext.checked || !hasAnswered) {
      return;
    }

    autoNextTimer = window.setTimeout(renderQuestion, autoNextDelay);
  }

  function clearAutoNextTimer() {
    if (autoNextTimer) {
      window.clearTimeout(autoNextTimer);
      autoNextTimer = null;
    }
  }

  function switchAuthorQuestionMode(mode) {
    authorQuestionMode = mode;
    els.authorToWork.classList.toggle("active", mode === "author-to-work");
    els.workToAuthor.classList.toggle("active", mode === "work-to-author");
    renderQuestion();
  }

  function switchMode(mode) {
    activeMode = mode;
    clearAutoNextTimer();

    const isAuthorMode = mode === "author";
    els.authorMode.classList.toggle("active", isAuthorMode);
    els.termMode.classList.toggle("active", !isAuthorMode);
    els.authorQuiz.classList.toggle("hidden", !isAuthorMode);
    els.authorScore.classList.toggle("hidden", !isAuthorMode);
    els.termQuiz.classList.toggle("hidden", isAuthorMode);

    if (!isAuthorMode && termDeck.length === 0) {
      restartTermDeck();
    }
  }

  function restartTermDeck() {
    termDeck = shuffle(termData);
    termIndex = 0;
    termSubmitted = false;
    termAnsweredCount = 0;
    renderTermQuestion();
  }

  function renderTermQuestion() {
    updateTermScore();
    els.termAnswer.value = "";
    els.termAnswer.disabled = false;
    els.submitTerm.disabled = false;
    els.nextTerm.disabled = true;

    if (termDeck.length === 0) {
      els.termName.textContent = "没有可用术语";
      els.termNameZh.textContent = "请检查 data_shuyu.js 或 data_shuyu.json 是否包含术语数据。";
      els.termAnswer.disabled = true;
      els.submitTerm.disabled = true;
      els.nextTerm.disabled = true;
      setTermFeedback("", "");
      return;
    }

    if (termIndex >= termDeck.length) {
      els.termName.textContent = "本轮完成";
      els.termNameZh.textContent = "";
      els.termAnswer.disabled = true;
      els.submitTerm.disabled = true;
      els.nextTerm.disabled = true;
      setTermFeedback("所有术语已经按本轮随机顺序完成。可以重新洗牌再刷一轮。", "correct");
      return;
    }

    const term = getCurrentTerm();
    termSubmitted = false;
    els.termName.textContent = term.english || "";
    els.termNameZh.textContent = shouldShowChinese() ? term.chinese || "" : "";
    setTermFeedback("提交后会显示你的答案与标准定义的差异。", "");
  }

  function submitTermAnswer() {
    if (termSubmitted || termDeck.length === 0 || termIndex >= termDeck.length) {
      return;
    }

    const term = getCurrentTerm();
    const userAnswer = els.termAnswer.value.trim();
    const result = buildDefinitionDiff(userAnswer, term.definition_en || "");
    termSubmitted = true;
    termAnsweredCount += 1;
    els.termAnswer.disabled = true;
    els.submitTerm.disabled = true;
    els.nextTerm.disabled = false;

    setTermFeedback(renderDefinitionResult(term, result), result.isMatch ? "correct" : "wrong");
    updateTermScore();
  }

  function nextTermQuestion() {
    if (!termSubmitted) {
      return;
    }

    termIndex += 1;
    renderTermQuestion();
  }

  function getCurrentTerm() {
    return termDeck[termIndex] || {};
  }

  function updateTermScore() {
    const total = termDeck.length || termData.length;
    const current = total === 0 ? 0 : Math.min(termIndex + 1, total);
    els.termProgress.textContent = `${current} / ${total}`;
    els.termAnswered.textContent = String(termAnsweredCount);
  }

  function setTermFeedback(message, type) {
    els.termFeedback.className = `term-feedback${type ? ` is-${type}` : ""}`;
    els.termFeedback.innerHTML = message;
  }

  function renderDefinitionResult(term, result) {
    const chineseDefinition = shouldShowChinese() && term.definition_zh
      ? `<div class="definition-zh"><strong>中文释义</strong><p>${escapeHtml(term.definition_zh)}</p></div>`
      : "";
    const summary = result.isMatch ? "完全一致。" : "下面标出了遗漏或多写的部分。";

    return `
      <p class="diff-summary">${summary}</p>
      <div class="diff-block">
        <strong>你的答案</strong>
        <p>${result.userHtml || "<span class=\"diff-empty\">未填写</span>"}</p>
      </div>
      <div class="diff-block">
        <strong>标准答案</strong>
        <p>${result.answerHtml}</p>
      </div>
      ${chineseDefinition}
    `;
  }

  function buildDefinitionDiff(userText, answerText) {
    const userTokens = tokenize(userText);
    const answerTokens = tokenize(answerText);
    const diff = diffTokens(userTokens, answerTokens);
    const userHtml = diff
      .filter((part) => part.kind !== "missing")
      .map((part) => renderDiffToken(part, "extra"))
      .join(" ");
    const answerHtml = diff
      .filter((part) => part.kind !== "extra")
      .map((part) => renderDiffToken(part, "missing"))
      .join(" ");

    return {
      isMatch: normalizeForCompare(userText) === normalizeForCompare(answerText),
      userHtml,
      answerHtml
    };
  }

  function tokenize(text) {
    return String(text).match(/[A-Za-z0-9]+(?:'[A-Za-z0-9]+)?|[^\sA-Za-z0-9]/g) || [];
  }

  function normalizeForCompare(text) {
    return tokenize(text)
      .map((token) => token.toLowerCase())
      .join(" ")
      .replace(/\s+([.,;:!?])/g, "$1")
      .trim();
  }

  function diffTokens(userTokens, answerTokens) {
    const rows = userTokens.length + 1;
    const cols = answerTokens.length + 1;
    const dp = Array.from({ length: rows }, () => Array(cols).fill(0));

    for (let i = userTokens.length - 1; i >= 0; i -= 1) {
      for (let j = answerTokens.length - 1; j >= 0; j -= 1) {
        if (tokensEqual(userTokens[i], answerTokens[j])) {
          dp[i][j] = dp[i + 1][j + 1] + 1;
        } else {
          dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
      }
    }

    const parts = [];
    let i = 0;
    let j = 0;

    while (i < userTokens.length && j < answerTokens.length) {
      if (tokensEqual(userTokens[i], answerTokens[j])) {
        parts.push({ kind: "same", value: answerTokens[j] });
        i += 1;
        j += 1;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        parts.push({ kind: "extra", value: userTokens[i] });
        i += 1;
      } else {
        parts.push({ kind: "missing", value: answerTokens[j] });
        j += 1;
      }
    }

    while (i < userTokens.length) {
      parts.push({ kind: "extra", value: userTokens[i] });
      i += 1;
    }

    while (j < answerTokens.length) {
      parts.push({ kind: "missing", value: answerTokens[j] });
      j += 1;
    }

    return parts;
  }

  function tokensEqual(a, b) {
    return String(a).toLowerCase() === String(b).toLowerCase();
  }

  function renderDiffToken(part, highlightKind) {
    const value = escapeHtml(part.value);

    if (part.kind === highlightKind) {
      return `<mark class="diff-${highlightKind}">${value}</mark>`;
    }

    return value;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  els.next.addEventListener("click", renderQuestion);
  els.optionCount.addEventListener("change", renderQuestion);
  els.authorMode.addEventListener("click", () => switchMode("author"));
  els.termMode.addEventListener("click", () => switchMode("term"));
  els.authorToWork.addEventListener("click", () => switchAuthorQuestionMode("author-to-work"));
  els.workToAuthor.addEventListener("click", () => switchAuthorQuestionMode("work-to-author"));
  els.submitTerm.addEventListener("click", submitTermAnswer);
  els.nextTerm.addEventListener("click", nextTermQuestion);
  els.restartTerms.addEventListener("click", restartTermDeck);
  els.showChinese.addEventListener("change", () => {
    if (activeMode === "author") {
      renderCurrentQuestion();
    } else if (termSubmitted) {
      const term = getCurrentTerm();
      const result = buildDefinitionDiff(els.termAnswer.value.trim(), term.definition_en || "");
      setTermFeedback(renderDefinitionResult(term, result), result.isMatch ? "correct" : "wrong");
      els.termNameZh.textContent = shouldShowChinese() ? term.chinese || "" : "";
    } else {
      const term = getCurrentTerm();
      els.termNameZh.textContent = shouldShowChinese() ? term.chinese || "" : "";
    }

    if (hasAnswered && currentQuestion) {
      const selectedOption = currentQuestion.options[selectedOptionIndex];
      const wasCorrect = selectedOption ? selectedOption.isCorrect : true;
      setAnswerFeedback(wasCorrect);
    }
  });
  els.autoNext.addEventListener("change", () => {
    if (!hasAnswered || !currentQuestion) {
      return;
    }

    const selectedOption = currentQuestion.options[selectedOptionIndex];
    const wasCorrect = selectedOption ? selectedOption.isCorrect : true;
    setAnswerFeedback(wasCorrect);

    if (els.autoNext.checked) {
      scheduleAutoNext();
    } else {
      clearAutoNextTimer();
    }
  });

  renderScore();
  renderQuestion();
  updateTermScore();
})();
