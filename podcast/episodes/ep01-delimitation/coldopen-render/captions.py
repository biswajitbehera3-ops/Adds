"""Caption timing for the cold open. Each phrase sits on one speech run measured with ffmpeg silencedetect
(-32 dB, 0.18 s) on the HeyGen clips; words inside a run are spread by their length (no word-level ASR here).
Studio beats only: phrases spoken while a board is on screen are left out."""
import json, os
OFF = {'c01': 0.0, 'c02': 10.56, 'c03': 16.92, 'c04': 28.72, 'c05': 34.64}
G, K = 'genius', 'questioner'
RUNS = [  # clip, start, end (clip seconds), who, phrase
 ('c01', .34, .60, K, 'Ginny…'), ('c01', .93, 2.15, K, 'aaj main mobile dekh raha tha —'),
 ('c01', 2.48, 3.96, K, 'ek delimitation bill pass hua hai.'), ('c01', 4.27, 4.91, K, 'Tujhe pata hai kya?'),
 ('c01', 5.76, 6.11, G, 'Haan bhai!'), ('c01', 6.54, 7.00, G, 'Woh bill'),
 ('c01', 7.30, 9.15, G, 'hamare desh mein jo Lok Sabha ki seats hain…'), ('c01', 9.42, 10.50, G, 'unko badhane ke liye hai.'),
 ('c02', 0.0, .85, K, 'Badhane ke liye?'), ('c02', 1.23, 1.57, K, 'Kitni?'),
 ('c03', 0.0, .43, K, 'Itni'), ('c03', .73, 1.32, K, 'saari?!'), ('c03', 1.63, 2.49, K, 'Par kyun?'),
 ('c04', .33, .64, K, 'Achha…'), ('c04', .94, 1.96, K, 'toh mere vote ka kya hoga?'), ('c04', 2.31, 3.48, K, 'Chhota hoga ya bada?'),
 ('c04', 4.12, 4.55, G, 'Yahi toh'), ('c04', 4.92, 5.61, G, 'aaj samjhenge.'),
 ('c05', 0.0, .87, K, 'Namaste doston!'), ('c05', 1.16, 1.66, K, 'Main Kenny —'),
 ('c05', 2.56, 3.13, G, 'aur main Ginny.'), ('c05', 3.66, 4.18, G, 'Aur ye hai'), ('c05', 4.52, 5.17, G, 'Kenny and Ginny:'),
 ('c05', 5.59, 6.19, G, 'badi news,'), ('c05', 6.49, 7.30, G, 'seedhi bhasha mein.'),
]
lines = []
for clip, a, b, who, text in RUNS:
    s, e = OFF[clip] + a, OFF[clip] + b
    ws = [w.strip('…—') for w in text.split() if w.strip('…—')]; tot = sum(len(w) + 1 for w in ws); t = s; words = []
    for w in ws:
        d = (e - s) * (len(w) + 1) / tot; words.append({'w': w, 's': round(t, 3), 'e': round(t + d, 3)}); t += d
    lines.append({'who': who, 'start': round(s - .05, 3), 'end': round(e + .25, 3), 'words': words})
# merge very short neighbouring runs of the same speaker so a caption stays up long enough to read (max 4-5 words)
merged = []
for l in lines:
    m = merged[-1] if merged else None
    if m and m['who'] == l['who'] and l['start'] - m['end'] < .5 and len(m['words']) + len(l['words']) <= 5:
        m['words'] += l['words']; m['end'] = l['end']
    else: merged.append(dict(l))
for a, b in zip(merged, merged[1:]): a['end'] = min(a['end'], b['start'])
out = os.path.join(os.path.dirname(__file__), '../../../remotion/public/captions/ep01_coldopen.json')
json.dump({'format': 'long', 'lines': merged}, open(out, 'w'), indent=1, ensure_ascii=False); print(len(merged), 'caption groups')
