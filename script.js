function countWords(text) {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .length;
}

function countCharacters(text) {
  return text.length;
}

function countLetters(text) {
  const match = text.match(/[A-Za-z]/g);
  return match ? match.length : 0;
}

function countParagraphs(text) {
  if (!text.trim()) return 0;
  return text
    .trim()
    .split(/\n{2,}|\r\n{2,}|\r{2,}/)
    .filter(p => p.trim().length > 0).length;
}

function estimateReadingTime(wordCount, wpm = 200) {
  const minutes = wordCount / wpm;
  return Math.max(1, Math.ceil(minutes));
}

let lastEditedTimestamp = null;

function formatRelativeTime(date) {
  if (!date) return 'never';
  const now = new Date();
  const diffMs = now - date;
  const diffSeconds = Math.floor(diffMs / 1000);
  if (diffSeconds < 5) return 'a few seconds ago';
  if (diffSeconds < 60) return `${diffSeconds} seconds ago`;
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
}

function setLastEdited() {
  lastEditedTimestamp = new Date();
  renderLastEdited();
}

function renderLastEdited() {
  const lastEditedEl = document.getElementById('lastEdited');
  if (lastEditedTimestamp) {
    lastEditedEl.textContent = `Last Edited: ${formatRelativeTime(lastEditedTimestamp)}`;
  } else {
    lastEditedEl.textContent = 'Last Edited: never';
  }
}

function updateResumeAnalytics() {
  setLastEdited();
  const resumeText = document.getElementById('resumeContent').value;
  const words = countWords(resumeText);
  const chars = countCharacters(resumeText);
  const letters = countLetters(resumeText);
  const paragraphs = countParagraphs(resumeText);
  const minutes = estimateReadingTime(words);

  document.getElementById('wordCount').textContent = words;
  document.getElementById('charCount').textContent = chars;
  document.getElementById('letterCount').textContent = letters;
  document.getElementById('paragraphCount').textContent = paragraphs;
  document.getElementById('readingTime').textContent = `${minutes} minute${minutes > 1 ? 's' : ''}`;

  const wordScope = document.getElementById('wordScope');
  const lengthWarning = document.getElementById('lengthWarning');

  if (words >= 300 && words <= 700) {
    wordScope.innerHTML = 'Recommended length: <strong>300–700 words</strong> (good)';
    wordScope.style.color = '#2b7a2b';
  } else {
    wordScope.innerHTML = 'Recommended length: <strong>300–700 words</strong> (aim for this range)';
    wordScope.style.color = '#b54747';
  }

  if (words > 700) {
    lengthWarning.style.display = 'block';
    lengthWarning.innerHTML = `Resume Length: ${words} words<br>Warning:<br>The recommended resume length is under 700 words.<br>Please consider reducing the content for better readability.`;
  } else {
    lengthWarning.style.display = 'none';
    lengthWarning.textContent = '';
  }
}

const skills = [];

function renderSkills() {
  const list = document.getElementById('skillsList');
  list.innerHTML = '';
  skills.forEach(skill => {
    const li = document.createElement('li');
    li.textContent = skill;
    list.appendChild(li);
  });
}

function showSkillWarning(message) {
  const warningEl = document.getElementById('skillWarning');
  warningEl.textContent = message || '';
  warningEl.style.display = message ? 'block' : 'none';
}

function titleCase(text) {
  return text
    .split(' ')
    .map(word => {
      if (!word) return '';
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

function addSkill() {
  const input = document.getElementById('skillInput');
  let skill = input.value.trim();
  if (!skill) {
    showSkillWarning('Please enter a skill.');
    return;
  }

  const normalizedSkill = skill.toLowerCase();
  const duplicate = skills.some(item => item.toLowerCase() === normalizedSkill);

  if (duplicate) {
    showSkillWarning(`Duplicate skill detected: ${skill}`);
    return;
  }

  let skillToAdd = skill;
  if (skill === skill.toLowerCase() && /[a-z]/.test(skill)) {
    const formatted = titleCase(skill);
    skillToAdd = formatted;
    showSkillWarning(`Suggestion: proper capitalization: ${formatted}`);
  } else {
    showSkillWarning(`Added skill: ${skill}`);
  }

  skills.push(skillToAdd);
  renderSkills();
  input.value = '';
  input.focus();

  setTimeout(() => {
    if (document.activeElement !== input) {
      showSkillWarning('');
    }
  }, 2500);
}

window.addEventListener('DOMContentLoaded', () => {
  const textarea = document.getElementById('resumeContent');
  textarea.addEventListener('input', updateResumeAnalytics);

  document.getElementById('addSkillBtn').addEventListener('click', () => {
    addSkill();
    setLastEdited();
  });

  document.getElementById('skillInput').addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addSkill();
      setLastEdited();
    }
  });

  updateResumeAnalytics();

  setInterval(renderLastEdited, 30000);
});
