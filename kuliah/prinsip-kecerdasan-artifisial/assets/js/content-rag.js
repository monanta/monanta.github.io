/* ============================================================
   Modul 14 : Retrieval-Augmented Generation (RAG)
   Sumber: Lewis dkk. (2020) + bagian retrieval presentasi NLP
   ============================================================ */
window.PKA = window.PKA || { modules: [], quiz: [], cards: [] };

PKA.modules.push({
  id: 'rag',
  num: 14,
  group: 'Aplikasi',
  title: 'RAG — Retrieval-Augmented Generation',
  short: 'Menggabungkan pencarian dokumen dengan pembangkitan jawaban oleh LLM.',
  kicker: 'Aplikasi · Lewis dkk., NeurIPS 2020',
  lede: 'Sebuah LLM hanya tahu apa yang tersimpan di bobotnya. RAG menambahkan ingatan kedua yang bisa diganti kapan saja: cari dulu buktinya, baru susun jawabannya. Pipeline-nya memakai seluruh perkakas modul NLP — representasi, similarity, dan evaluasi per task.',
  html: `
<p class="pills">
  <span class="pill b">Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks</span>
  <span class="pill">Lewis dkk.</span><span class="pill">NeurIPS 2020</span>
</p>

<h3>1. Masalah yang diselesaikan RAG</h3>
<div class="grid c4">
  <div class="mini"><h6>Pengetahuan membeku</h6><p>Bobot model berhenti di tanggal pelatihan. Fakta baru tidak masuk tanpa melatih ulang.</p></div>
  <div class="mini"><h6>Halusinasi</h6><p>Model menghasilkan kalimat yang lancar tetapi tidak berdasar, karena tidak ada sumber yang dirujuk.</p></div>
  <div class="mini"><h6>Tidak bisa dilacak</h6><p>Jawaban tanpa kutipan sulit diperiksa kebenarannya.</p></div>
  <div class="mini"><h6>Data privat</h6><p>Dokumen internal tidak pernah ada di data pelatihan model umum.</p></div>
</div>

<div class="callout remember"><div class="ct">Dua jenis memori</div>
<p><strong>Parametric memory</strong> — pengetahuan yang tersimpan di dalam bobot model; mahal diubah. <strong>Non-parametric memory</strong> — indeks dokumen di luar model; bisa ditambah, dikoreksi, atau dihapus tanpa melatih ulang apa pun. RAG adalah penggabungan keduanya.</p></div>

<h3>2. Arsitektur: dua fase</h3>
<div class="svgwrap">
<svg viewBox="0 0 860 260" role="img" aria-label="Arsitektur RAG">
<defs><marker id="rg" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="var(--faint)"/></marker></defs>
<g font-family="system-ui" font-size="11.5" text-anchor="middle">
  <text x="200" y="18" font-size="11" font-weight="700" fill="var(--accent-2)">FASE 1 · INDEXING (offline, sekali di awal)</text>
  <rect x="8" y="30" width="112" height="42" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/>
  <text x="64" y="48" fill="var(--ink)">Dokumen</text><text x="64" y="63" font-size="10" fill="var(--muted)">pdf · web · notulen</text>
  <line x1="124" y1="51" x2="146" y2="51" stroke="var(--faint)" marker-end="url(#rg)"/>
  <rect x="150" y="30" width="104" height="42" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/>
  <text x="202" y="48" fill="var(--ink)">Chunking</text><text x="202" y="63" font-size="10" fill="var(--muted)">potong + overlap</text>
  <line x1="258" y1="51" x2="280" y2="51" stroke="var(--faint)" marker-end="url(#rg)"/>
  <rect x="284" y="30" width="112" height="42" rx="8" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/>
  <text x="340" y="48" fill="var(--accent-2)" font-weight="600">Embedding</text><text x="340" y="63" font-size="10" fill="var(--muted)">tiap chunk → vektor</text>
  <line x1="400" y1="51" x2="422" y2="51" stroke="var(--faint)" marker-end="url(#rg)"/>
  <rect x="426" y="30" width="118" height="42" rx="8" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/>
  <text x="485" y="48" fill="var(--accent-2)" font-weight="600">Vector store</text><text x="485" y="63" font-size="10" fill="var(--muted)">indeks ANN</text>

  <text x="200" y="118" font-size="11" font-weight="700" fill="var(--accent)">FASE 2 · RETRIEVAL + GENERATION (setiap pertanyaan)</text>
  <rect x="8" y="130" width="112" height="42" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/>
  <text x="64" y="155" fill="var(--ink)">Pertanyaan</text>
  <line x1="124" y1="151" x2="146" y2="151" stroke="var(--faint)" marker-end="url(#rg)"/>
  <rect x="150" y="130" width="104" height="42" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
  <text x="202" y="148" fill="var(--accent)" font-weight="600">Embed query</text><text x="202" y="163" font-size="10" fill="var(--muted)">vektor query</text>
  <line x1="258" y1="151" x2="280" y2="151" stroke="var(--faint)" marker-end="url(#rg)"/>
  <rect x="284" y="130" width="112" height="42" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
  <text x="340" y="148" fill="var(--accent)" font-weight="600">Similarity</text><text x="340" y="163" font-size="10" fill="var(--muted)">ambil top-k</text>
  <line x1="485" y1="78" x2="485" y2="128" stroke="var(--faint)" stroke-dasharray="4 3" marker-end="url(#rg)"/>
  <line x1="396" y1="151" x2="422" y2="151" stroke="var(--faint)" marker-end="url(#rg)"/>
  <rect x="426" y="130" width="118" height="42" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/>
  <text x="485" y="148" fill="var(--ink)">k chunk teratas</text><text x="485" y="163" font-size="10" fill="var(--muted)">+ metadata sumber</text>
  <line x1="548" y1="151" x2="572" y2="151" stroke="var(--faint)" marker-end="url(#rg)"/>
  <rect x="576" y="130" width="124" height="42" rx="8" fill="var(--violet-soft)" stroke="var(--violet)"/>
  <text x="638" y="148" fill="var(--violet)" font-weight="600">Prompt dirakit</text><text x="638" y="163" font-size="10" fill="var(--muted)">konteks + pertanyaan</text>
  <line x1="704" y1="151" x2="728" y2="151" stroke="var(--faint)" marker-end="url(#rg)"/>
  <rect x="732" y="130" width="120" height="42" rx="8" fill="var(--violet-soft)" stroke="var(--violet)"/>
  <text x="792" y="148" fill="var(--violet)" font-weight="700">LLM</text><text x="792" y="163" font-size="10" fill="var(--muted)">jawaban + sitasi</text>
  <text x="430" y="206" fill="var(--faint)" font-size="11">Model tidak pernah dilatih ulang. Yang berubah hanyalah isi indeks.</text>
</g>
</svg>
</div>

<h3>3. Coba sendiri: retrieval berjalan sungguhan</h3>
<p>Korpusnya adalah ringkasan materi kuliah ini. Skor kemiripan dihitung betulan di browser — bukan contoh yang sudah disiapkan:</p>

<div data-widget="ragDemo"></div>

<h3>4. Dense vs sparse retrieval</h3>
<div class="tw"><table>
<thead><tr><th></th><th>Sparse (leksikal)</th><th>Dense (semantik)</th></tr></thead>
<tbody>
<tr><td>Representasi</td><td>Vektor panjang &amp; hampir semuanya nol — TF-IDF, BM25</td><td>Vektor padat berdimensi ratusan — embedding model</td></tr>
<tr><td>Mencocokkan</td><td><strong>Kata yang sama persis</strong></td><td><strong>Makna yang mirip</strong> walau katanya berbeda</td></tr>
<tr><td>Kuat pada</td><td>Istilah teknis, nama produk, kode, singkatan langka</td><td>Parafrase, sinonim, pertanyaan bahasa sehari-hari</td></tr>
<tr><td>Lemah pada</td><td>Parafrase — "cara merawat gigi" tidak cocok dengan "tips menjaga kesehatan gigi"</td><td>Istilah langka yang tidak terwakili baik di ruang embedding</td></tr>
<tr><td>Butuh pelatihan?</td><td>Tidak</td><td>Ya, perlu model embedding</td></tr>
</tbody></table></div>

<div class="callout"><div class="ct">Hybrid retrieval</div>
<p>Praktik umum sekarang: jalankan keduanya lalu gabungkan peringkatnya (misalnya dengan <em>reciprocal rank fusion</em>), kemudian lewatkan kandidat teratas ke <strong>reranker</strong> — biasanya cross-encoder yang membaca pasangan (query, chunk) sekaligus. Cross-encoder jauh lebih akurat tetapi lambat, jadi dipakai hanya untuk menyaring ulang puluhan kandidat, bukan seluruh korpus.</p></div>

<h3>5. Keputusan desain yang menentukan kualitas</h3>
<div class="grid c2">
  <div class="mini"><h6>Ukuran chunk</h6><p>Terlalu kecil → konteks terpotong dan jawabannya menggantung. Terlalu besar → satu chunk memuat banyak topik sehingga skor kemiripannya kabur. Overlap antar-chunk mencegah kalimat penting terbelah di perbatasan.</p></div>
  <div class="mini"><h6>Nilai k</h6><p>k kecil → risiko bukti yang benar tidak terambil. k besar → konteks penuh gangguan, dan model cenderung melewatkan informasi di tengah prompt.</p></div>
  <div class="mini"><h6>Metadata</h6><p>Judul, bagian, tanggal, dan sumber ikut disimpan agar jawaban bisa menyertakan sitasi dan agar pencarian bisa disaring lebih dulu.</p></div>
  <div class="mini"><h6>Instruksi pada prompt</h6><p>Perintah eksplisit untuk menjawab <strong>hanya</strong> dari konteks, dan mengatakan tidak tahu bila buktinya tidak ada, adalah pertahanan utama terhadap halusinasi.</p></div>
</div>

<h3>6. Evaluasi RAG — dua lapis</h3>
<div class="tw"><table>
<thead><tr><th>Lapis</th><th>Yang diukur</th><th>Metrik</th></tr></thead>
<tbody>
<tr><td><strong>Retrieval</strong></td><td>Apakah bukti yang benar berhasil diambil?</td><td>Recall@k · MRR · MAP · nDCG <span style="color:var(--faint)">— persis metrik retrieval di modul 13</span></td></tr>
<tr><td><strong>Generation</strong></td><td>Apakah jawabannya berdasar dan relevan?</td><td><em>Faithfulness</em> / groundedness (setiap klaim didukung konteks) · <em>answer relevance</em> · Exact Match &amp; F1 bila jawabannya pendek · evaluasi manusia</td></tr>
</tbody></table></div>

<div class="callout trap"><div class="ct">Diagnosis kegagalan — cek retrieval dulu</div>
<p>Kalau jawabannya salah, pertanyaan pertama bukan "modelnya kurang pintar?" melainkan <strong>"apakah chunk yang benar ada di antara k teratas?"</strong> Bila tidak ada, memperbaiki prompt atau mengganti LLM tidak akan menolong — masalahnya ada di indexing, chunking, atau retrieval. Ini penerapan langsung prinsip <em>error analysis</em> dari modul 13.</p></div>

<h4>Mode kegagalan yang khas</h4>
<ul>
  <li><strong>Bukti tidak terambil</strong> — chunking buruk, k terlalu kecil, atau query dan dokumen memakai kosakata yang berbeda.</li>
  <li><strong>Bukti terambil tetapi diabaikan</strong> — konteks terlalu panjang, informasi penting berada di tengah.</li>
  <li><strong>Konteks bertentangan</strong> — dua chunk menyatakan hal berbeda; tanpa metadata tanggal, model tidak tahu mana yang terbaru.</li>
  <li><strong>Jawaban melampaui bukti</strong> — model menambahkan detail yang tidak ada di konteks; inilah yang diukur <em>faithfulness</em>.</li>
</ul>

<h3>7. Varian dan arah lanjutan</h3>
<div class="grid c3">
  <div class="mini"><h6>Query rewriting</h6><p>Pertanyaan pengguna diperbaiki atau dipecah lebih dulu sebelum dicari, misalnya menyelesaikan kata ganti pada percakapan berlanjut.</p></div>
  <div class="mini"><h6>Multi-hop / iteratif</h6><p>Hasil pencarian pertama dipakai untuk menyusun pencarian berikutnya, untuk pertanyaan yang jawabannya tersebar di beberapa dokumen.</p></div>
  <div class="mini"><h6>GraphRAG</h6><p>Alih-alih potongan teks lepas, pengetahuan disimpan sebagai graf entitas dan relasi, sehingga pertanyaan menyeluruh bisa dijawab lewat penelusuran graf.</p></div>
</div>

<h3>8. RAG vs fine-tuning</h3>
<div class="tw"><table>
<thead><tr><th>Pertimbangan</th><th>RAG</th><th>Fine-tuning</th></tr></thead>
<tbody>
<tr><td>Cocok untuk</td><td>Menambah <strong>pengetahuan</strong> dan fakta</td><td>Menanamkan <strong>gaya, format, atau perilaku</strong> tugas</td></tr>
<tr><td>Memperbarui</td><td>Cukup ubah isi indeks</td><td>Perlu melatih ulang</td></tr>
<tr><td>Bisa menyertakan sitasi</td><td>Ya</td><td>Tidak secara alami</td></tr>
<tr><td>Parameter model</td><td>Tidak berubah</td><td>Berubah</td></tr>
<tr><td>Biaya per pertanyaan</td><td>Lebih tinggi — ada pencarian dan prompt yang lebih panjang</td><td>Lebih rendah</td></tr>
</tbody></table></div>
<p style="font-size:13.5px;color:var(--muted)">Keduanya tidak saling meniadakan: fine-tuning untuk cara menjawab, RAG untuk bahan jawabannya. Ingat pembedaan di modul 13 — training dan fine-tuning mengubah parameter, prompting (termasuk prompt berisi konteks hasil retrieval) tidak.</p>

<div class="callout remember"><div class="ct">Tiga kalimat untuk diingat</div>
<ol style="margin-bottom:0">
  <li>RAG = <strong>parametric memory (LLM) + non-parametric memory (indeks dokumen)</strong>.</li>
  <li>Alurnya: indexing (chunk → embed → simpan), lalu per pertanyaan: embed query → ambil top-k → rakit prompt → hasilkan jawaban.</li>
  <li>Evaluasinya <strong>dua lapis</strong>; kalau jawabannya salah, periksa retrieval lebih dulu.</li>
</ol></div>
`,
  check: [
    { q: 'Apa yang dimaksud non-parametric memory dalam RAG?',
      o: ['Bobot LLM yang dibekukan', 'Indeks dokumen di luar model yang bisa diperbarui tanpa melatih ulang',
          'Cache jawaban sebelumnya', 'Parameter embedding yang tidak dilatih'], a: 1,
      e: 'Parametric memory = pengetahuan di dalam bobot model. Non-parametric memory = indeks dokumen eksternal; menambah atau mengoreksi isinya tidak memerlukan pelatihan ulang.' },
    { q: 'Query "cara merawat gigi" perlu menemukan dokumen "tips menjaga kesehatan gigi". Pendekatan mana yang lebih tepat?',
      o: ['Sparse retrieval (BM25) karena kata-katanya persis sama', 'Dense retrieval karena mencocokkan makna, bukan kata yang sama',
          'Keduanya sama saja', 'Tidak satu pun bisa'], a: 1,
      e: 'Tidak ada kata yang benar-benar sama selain "gigi", sehingga pencocokan leksikal lemah. Dense retrieval mencocokkan kemiripan semantik — persis contoh yang dipakai di presentasi NLP.' },
    { q: 'Jawaban RAG salah. Langkah diagnosis yang pertama dilakukan adalah…',
      o: ['Mengganti LLM dengan yang lebih besar', 'Memperbaiki kalimat prompt',
          'Memeriksa apakah chunk yang benar ada di antara k teratas', 'Menambah jumlah epoch pelatihan'], a: 2,
      e: 'Bila bukti yang benar tidak terambil, mengganti model atau memperbaiki prompt tidak menolong. Periksa lapis retrieval dulu — indexing, chunking, atau nilai k.' }
  ]
});
