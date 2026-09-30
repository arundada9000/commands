/* Turns the packed deck back into cards. Runs in the browser and in tests. */
export function unpack(d) {
  const count = {};
  return d.rows.map((r) => {
    const tool = d.tools[r[0]].id;
    count[tool] = (count[tool] ?? -1) + 1;
    return {
      id: tool + "-" + r[1], n: count[tool], tool, title: r[2], group: d.groups[r[3]], command: r[4], description: r[5],
      tags: r[6].map((i) => d.tags[i]),
      notes: r[7].map((i) => { const s = d.notes[i], k = s.indexOf("|"); return [s.slice(0, k), s.slice(k + 1)]; }),
    };
  });
}
