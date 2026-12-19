export function createDrills(outcomes) {
  function drills(day) {
    const n = Number(day.key.slice(3))
    const unit = n <= 2 ? n - 1 : Math.floor((n - 1) / 2) + 1
    const ids = n <= 2 ? [0, 1, 2, 3, 4, 5] : n % 2 ? [0, 1, 2, 3] : [4, 5]
    /** @type {Array<{unit:number,key:string,day:typeof day,i?:number,topic?:number}>} */
    const list = ids.map((i) => ({ unit, i, key: day.key + ':' + i, day }))
    if (n <= 2 || n % 2 === 0)
      list.push(
        ...outcomes[unit].map((topic) => ({ unit, topic, key: day.key + ':s' + topic, day })),
      )
    return list
  }
  function rate(state, item, again, now = Date.now()) {
    const last = state.coach[item.key]
    state.coach[item.key] = {
      at: now,
      again,
      stage: again ? 0 : Math.min(5, (last?.stage || 0) + 1),
    }
    if (item.topic != null) {
      const key = 'A1-review-' + item.topic
      state.steps = state.steps.filter((id) => id !== key)
      if (!again) state.steps.push(key)
    }
  }
  function dueItems(state, days, now = Date.now()) {
    return days
      .flatMap(drills)
      .filter((item) => {
        const r = state.coach[item.key]
        return r && (r.again || (r.stage < 5 && now - r.at >= [0, 1, 3, 7, 14][r.stage] * 86400000))
      })
      .sort(
        (a, b) =>
          Number(state.coach[b.key].again) - Number(state.coach[a.key].again) ||
          state.coach[a.key].at - state.coach[b.key].at,
      )
  }
  return { drills, dueItems, rate }
}
