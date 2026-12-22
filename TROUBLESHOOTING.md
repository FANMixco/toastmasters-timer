# Toastmasters Timer web troubleshooting

## Test the timer before a meeting

1. Open the [web timer](https://tmtimer.federiconavarrete.com/) and select **Question of the Day (30s)**.
2. Tap **Vibration**, **Beep**, or **Clapping** to turn each cue on or off independently. On a narrow screen, check **More options (…)**. Turning vibration on saves your preference without sending a test pulse.
3. Tap **Play** and keep the timer visible with the screen unlocked.

| Elapsed time | What to expect with all cues enabled |
| --- | --- |
| 10 seconds | Green, a beep and a vibration |
| 20 seconds | Yellow, a beep and a vibration |
| 30 seconds | Red, a beep and a vibration |
| 60 seconds | Applause if you leave the timer running with the default 30-second grace period |

For a silent meeting, turn off both **Beep** and **Clapping**. Leave **Vibration** on if you want a private cue.

## The colors change but the phone stays still

**Check Android’s Touch feedback setting first**, even if calls, notifications or other websites make the phone vibrate. In a Pixel 8a test, Chrome accepted the timer’s vibration request. Android treated it as touch feedback and suppressed it because that setting was off.

1. On a Pixel, open **Settings → Sound & vibration → Vibration & haptics**. On other Android phones, try **Settings → Accessibility → Vibration & haptics** or search Settings for **Touch feedback**.
2. Turn on **Use vibration & haptics** if available. Enable **Touch feedback** or move its slider above zero.
3. Return to the timer and repeat the 10-second green cue. If it still fails, temporarily turn off **Silent mode** or **Do Not Disturb** and retest before the meeting. Restore your preferred settings afterward.

These settings affect other apps too. To stop only the timer’s vibrations, turn off **Vibration** in the timer.

See [Android vibration settings](https://support.google.com/accessibility/android/answer/9078946?hl=en) and [browser vibration limits](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate).

## The vibration button is missing

Check **More options (…)** first. The web timer hides vibration on desktop, on iPhone and iPad, and when the browser lacks vibration support. On Android, turn off **Desktop site** in the browser menu and reload in mobile view. If the button stays hidden, try another Android browser or use **Beep** and the color cues.

## Beeps or applause are silent

- **Both are silent.** Raise **Media volume** and check whether sound is going to headphones or a Bluetooth speaker. In Chrome on Android, open **⋮ → Settings → Site settings → Sound** and check whether the timer site is blocked. Allow sound for the timer, return to the page and tap **Play**. See [Pixel volume and output settings](https://support.google.com/pixelphone/answer/2819577?hl=en) and [Chrome site permissions](https://support.google.com/chrome/answer/114662?co=GENIE.Platform%3DAndroid&hl=en).
- **Beeps work but applause is missing.** Enable **Clapping** separately and let the timer run past red. To change the delay, tap **Clapping** three times quickly, set the grace period and save. Check that clapping is still enabled.
- **The first cue is silent.** Enable sound while online before starting so the browser has time to load the audio files.

## The clock or controls disappear

- **Colors appear without elapsed time.** Tap the trophy once to turn **Champion mode** off. Tap again to hide the clock.
- **Most controls disappear during a speech.** Pause the timer and tap the trophy three times quickly to toggle **Ninja mode**. Resume to check whether the controls stay visible.

If a problem persists, include your phone model, browser, whether you opened the site or a home-screen shortcut, and which cues worked during the 30-second test in your [issue report](https://github.com/FANMixco/toastmasters-timer/issues).
