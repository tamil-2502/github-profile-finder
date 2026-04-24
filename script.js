const usernameInput = document.getElementById("usernameInput");
const searchBtn = document.getElementById("searchBtn");
const profileDiv = document.getElementById("profile");
const reposDiv = document.getElementById("repos");
const errorDiv = document.getElementById("error");
const loader = document.getElementById("loader");
const themeToggle = document.getElementById("themeToggle");

const repoSearch = document.getElementById("repoSearch");
const sortRepos = document.getElementById("sortRepos");
const copyProfileBtn = document.getElementById("copyProfile");

const saveFavoriteBtn = document.getElementById("saveFavorite");
const favoritesList = document.getElementById("favoritesList");
const compareBtn = document.getElementById("compareBtn");
const compareContainer = document.getElementById("compareContainer");

let currentRepos = [];
let currentProfileUrl = "";
let currentUser = "";

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

renderFavorites();

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(
    "theme",
    document.body.classList.contains("dark") ? "dark" : "light"
  );
});

searchBtn.addEventListener("click", () => {
  const username = usernameInput.value.trim();
  if (username) fetchProfile(username);
});

async function fetchProfile(username) {
  loader.classList.remove("hidden");
  errorDiv.classList.add("hidden");
  profileDiv.innerHTML = "";
  reposDiv.innerHTML = "";

  try {
    const userRes = await fetch(`https://api.github.com/users/${username}`);
    if (!userRes.ok) throw new Error("User not found");

    const user = await userRes.json();

    const repoRes = await fetch(user.repos_url);
    const repos = await repoRes.json();

    currentRepos = repos;
    currentProfileUrl = user.html_url;
    currentUser = user.login;

    displayProfile(user);
    displayRepos(currentRepos);
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.classList.remove("hidden");
  } finally {
    loader.classList.add("hidden");
  }
}

function displayProfile(user) {
  profileDiv.innerHTML = `
    <img src="${user.avatar_url}" alt="avatar">
    <h2>${user.name || user.login}</h2>
    <p>${user.bio || "No bio available"}</p>
    <p>Followers: ${user.followers} | Following: ${user.following}</p>
    <p>Repos: ${user.public_repos}</p>
  `;
}

function displayRepos(repos) {
  reposDiv.innerHTML = "";

  if (repos.length === 0) {
    reposDiv.innerHTML = `<p class="empty-state">No repositories found.</p>`;
    return;
  }

  repos.forEach(repo => {
    reposDiv.innerHTML += `
      <div class="repo">
        <a href="${repo.html_url}" target="_blank">${repo.name}</a>
        <p>⭐ ${repo.stargazers_count} | 🍴 ${repo.forks_count}</p>
        <span class="language-tag">${repo.language || "Unknown"}</span>
      </div>
    `;
  });
}

repoSearch.addEventListener("input", () => {
  const value = repoSearch.value.toLowerCase();
  const filtered = currentRepos.filter(repo =>
    repo.name.toLowerCase().includes(value)
  );
  displayRepos(filtered);
});

sortRepos.addEventListener("change", () => {
  let sorted = [...currentRepos];

  if (sortRepos.value === "stars") {
    sorted.sort((a, b) => b.stargazers_count - a.stargazers_count);
  } else if (sortRepos.value === "forks") {
    sorted.sort((a, b) => b.forks_count - a.forks_count);
  } else {
    sorted.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  }

  displayRepos(sorted);
});

copyProfileBtn.addEventListener("click", async () => {
  if (currentProfileUrl) {
    await navigator.clipboard.writeText(currentProfileUrl);
    alert("Profile URL copied!");
  }
});

saveFavoriteBtn.addEventListener("click", () => {
  if (currentUser && !favorites.includes(currentUser)) {
    favorites.push(currentUser);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    renderFavorites();
  }
});

function renderFavorites() {
  favoritesList.innerHTML = "";
  favorites.forEach(user => {
    const div = document.createElement("div");
    div.className = "favorite-item";
    div.textContent = user;
    div.onclick = () => fetchProfile(user);
    favoritesList.appendChild(div);
  });
}

compareBtn.addEventListener("click", async () => {
  const secondUser = prompt("Enter second GitHub username:");
  if (!secondUser || !currentUser) return;

  const [res1, res2] = await Promise.all([
    fetch(`https://api.github.com/users/${currentUser}`),
    fetch(`https://api.github.com/users/${secondUser}`)
  ]);

  const user1 = await res1.json();
  const user2 = await res2.json();

  compareContainer.innerHTML = `
    <div class="repo">
      <h3>${user1.login}</h3>
      <p>Followers: ${user1.followers}</p>
      <p>Repos: ${user1.public_repos}</p>
    </div>
    <div class="repo">
      <h3>${user2.login}</h3>
      <p>Followers: ${user2.followers}</p>
      <p>Repos: ${user2.public_repos}</p>
    </div>
  `;
});