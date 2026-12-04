// Loads data/projects.json and builds the project list:
// a card with a thumbnail for each project, and a numbered index on the right.
// base = path back to the site root ("" on the home page, "../" inside /projects/)

const pad = (i) => "{" + String(i + 1).padStart(2, "0") + "}";

// projects without a banner image get a soft colored block with their number
function thumb(project, i, base) {
  if (project.bannerImg) {
    const src = /^https?:/.test(project.bannerImg) ? project.bannerImg : base + project.bannerImg;
    return `<img src="${src}" alt="${project.title}" loading="lazy">`;
  }
  const hue = (i * 47 + 250) % 360;
  return `<div class="placeholder" style="background:hsl(${hue} 60% 94%)">${pad(i)}</div>`;
}

export async function showProjects(base) {
  const projects = await (await fetch(base + "data/projects.json", { cache: "no-store" })).json();

  document.getElementById("project-cards").innerHTML = projects
    .map((project, i) => `<a class="card fade" href="${base + project.url}">
        <p class="label num">${pad(i)}</p>
        <div class="thumb">${thumb(project, i, base)}<span class="tag">${project.assignment}</span></div>
      </a>`)
    .join("");

  document.getElementById("project-list").insertAdjacentHTML(
    "beforeend",
    projects
      .map((project, i) => `<a href="${base + project.url}">
          <span>${project.title}</span><span>${project.kind}</span><span class="num">${pad(i)}</span>
        </a>`)
      .join("")
  );
}
