// "What's new", under More on the first screen: opens news.html, a light page beside the game.
export default { id: 'news', systems: [{ id: 'news', home: { text: 'What’s new', what: 'What each version added, changed or took out', go: () => open('news.html', '_blank', 'noopener') } }] };
