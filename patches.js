// The list at the side follows the reading: it marks the version at the top of the screen and keeps it in sight. Without this, its links still work.
const list = document.querySelector(".versions");
const links = new Map([...list.querySelectorAll("a")].map(a => [a.hash.slice(1), a]));
const versions = [...document.querySelectorAll(".feed article")];
let marked = "";
let line = versions[0].id;  // the one that crosses a line near the top of the screen
let end = false;  // the page is at its end: the last ones are too short to ever reach that line
let chosen = "";  // the one somebody asked for, here or in a link, until they scroll on

function mark() {
	const id = chosen || (end ? versions.at(-1).id : line);
	if (id === marked || !links.has(id)) return;
	links.get(marked)?.removeAttribute("aria-current");
	marked = id;
	const a = links.get(id);
	a.setAttribute("aria-current", "true");
	const box = list.getBoundingClientRect(), it = a.getBoundingClientRect();  // moves the list alone, never the page
	list.scrollBy(it.left + it.width / 2 - box.left - box.width / 2, it.top + it.height / 2 - box.top - box.height / 2);
}

function arrive() {
	const at = document.getElementById(location.hash.slice(1));
	if (!at) return;
	chosen = at.closest("article")?.id ?? "";
	const fold = at.closest("details");  // "Read everything that changed", in the other page, comes to what is folded
	if (fold && !fold.open) {
		fold.open = true;
		at.scrollIntoView();
	}
	mark();
	setTimeout(() => addEventListener("scroll", () => { chosen = ""; mark(); }, {once: true}), 300);
}

const reading = new IntersectionObserver(seen => {
	for (const s of seen) if (s.isIntersecting) line = s.target.id;
	mark();
}, {rootMargin: "-15% 0px -84% 0px"});
versions.forEach(v => reading.observe(v));
new IntersectionObserver(([s]) => { end = s.isIntersecting; mark(); }, {threshold: 0.99}).observe(document.querySelector("footer"));
addEventListener("hashchange", arrive);
arrive();
