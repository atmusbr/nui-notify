import { computed, reactive } from "vue";
import fetchNui from "@utils/fetchNui";

const pad = (value) => String(value).padStart(2, "0");

const state = reactive({
  display: false,
  id: 0,
  total: 5,
  toasts: [],
  calls: [],
  grayscale: false,
  theme: {
    main: "88 101 242",
    mainText: "255 255 255",
    from: "2 3 18",
    to: "3 5 31",
  },
});

const styles = computed(() =>
  Object.fromEntries(
    Object.entries(state.theme).map(([name, value]) => [`--${name}`, value]),
  ),
);

export const callSettings = Object.assign(state, {
  styles,
  create({ tag, title, username, vehicle, location, phone, coords, timeout }) {
    const now = new Date();
    const call = {
      tag,
      title,
      username,
      vehicle,
      location,
      phone,
      coords,
      time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
      timeout: (timeout ?? 10000) + 50,
      id: state.id++,
    };

    if (state.calls.length >= state.total) state.calls.pop();
    state.calls.unshift(call);

    if (!state.display) {
      state.toasts.unshift(call);
      setTimeout(() => {
        const index = state.toasts.indexOf(call);
        if (index > -1) state.toasts.splice(index, 1);
      }, (timeout ?? 10000) + 100);
    }
  },
  waypoint(coords) {
    fetchNui("Waypoint", { Coords: coords });
    state.display = false;
  },
  phone(phone) {
    fetchNui("Phone", { Phone: phone });
    state.display = false;
  },
  close() {
    fetchNui("Close");
    state.display = false;
  },
});
