# Inizializzazione del Redmine locale: impostazioni, progetto, fasi, categorie, tracker «Acquisto», attivita' iniziali.
# Ripetibile: non duplica cio' che esiste gia'.
#   docker compose cp inizializza.rb redmine:/tmp/inizializza.rb
#   docker compose exec -T -e REDMINE_ADMIN_PASSWORD=... redmine bin/rails runner /tmp/inizializza.rb
# La chiave API dell'amministratore viene scritta in /tmp/chiave_api dentro il contenitore (non a video).

Redmine::DefaultData::Loader.load('it') if Redmine::DefaultData::Loader.no_data?

Setting.rest_api_enabled = '1'
Setting.default_language = 'it'
Setting.host_name = 'localhost:3080'
Setting.protocol = 'http'
Setting.app_title = 'Garzone — gestione progetto'
Setting.login_required = '1'
Setting.self_registration = '0'

admin = User.find_by!(login: 'admin')
nuova = ENV['REDMINE_ADMIN_PASSWORD'].to_s
unless nuova.empty?
  admin.password = nuova
  admin.password_confirmation = nuova
  admin.must_change_passwd = true
  admin.language = 'it'
  admin.save!
end
User.current = admin
File.write('/tmp/chiave_api', admin.api_key)

# --- tracker «Acquisto» con i suoi campi
base = Tracker.sorted.to_a
funzione = base[1] || base[0]
acquisto = Tracker.find_by(name: 'Acquisto')
unless acquisto
  acquisto = Tracker.create!(name: 'Acquisto', default_status: funzione.default_status, core_fields: Tracker::CORE_FIELDS)
  WorkflowRule.copy(funzione, nil, acquisto, nil)
end
campi = [
  ['Fornitore', 'string'],
  ['Costo previsto (€)', 'float'],
  ['Costo effettivo (€)', 'float'],
  ['Collegamento', 'link']
].map do |nome, formato|
  IssueCustomField.find_by(name: nome) ||
    IssueCustomField.create!(name: nome, field_format: formato, is_for_all: true, is_filter: true, trackers: [acquisto])
end
cf = campi.index_by(&:name)

# --- progetto
progetto = Project.find_by(identifier: 'garzone')
unless progetto
  progetto = Project.new(
    name: 'Garzone',
    identifier: 'garzone',
    is_public: false,
    description: 'Robot domestico di assistenza, non umanoide, guidato da modelli AI locali. ' \
                 'Base mobile + colonna verticale + braccio leggero. Piano: docs/PIANO.md nel repository.'
  )
  progetto.enabled_module_names = %w[issue_tracking time_tracking wiki documents files gantt calendar]
  progetto.trackers = Tracker.all
  progetto.save!
end
progetto.issue_custom_fields = (progetto.issue_custom_fields + campi).uniq

fasi = {
  'F0 Fondamenta' => 'Repository, licenze, regia, Redmine, requisiti, analisi dei rischi',
  'F1 Simulazione' => 'URDF, Gazebo, Nav2, MoveIt, API delle skill, pianificatore LLM su skill simulate',
  'F2 Base mobile' => 'Telaio, trazione, batteria, fungo, lidar, SLAM, teleoperazione',
  'F3 Colonna e braccio' => 'Lift, braccio V0, pinza, camera sul polso',
  'F4 Cervello' => 'Voce, VLM, memoria dei luoghi e degli oggetti, validatore',
  'F5 Manipolazione appresa' => 'Teleoperazione, raccolta dati, policy imitative',
  'F6 Casi d\'uso' => 'Scenari anziani e domestici ripetuti in casa',
  'F7 Carichi' => 'Pianale portante e tavola elevatrice'
}
versioni = fasi.to_h do |nome, descr|
  [nome, Version.find_by(project: progetto, name: nome) || Version.create!(project: progetto, name: nome, description: descr)]
end

categorie = %w[Gestione Software Meccanica Elettronica Sicurezza Acquisti].to_h do |nome|
  [nome, IssueCategory.find_by(project: progetto, name: nome) || IssueCategory.create!(project: progetto, name: nome)]
end

chiuso = IssueStatus.where(is_closed: true).sorted.first
priorita = IssuePriority.default || IssuePriority.active.first

# [fase, categoria, tracker, oggetto, descrizione, fatto, campi]
attivita = [
  ['F0 Fondamenta', 'Gestione', funzione, 'Repository git, licenze e .gitignore', 'Apache-2.0 (codice), CERN-OHL-P v2 (hardware), CC BY 4.0 (documenti).', true],
  ['F0 Fondamenta', 'Gestione', funzione, 'Regia portata da knex: regole, hook, guardie, test', 'scripts/regia/regole.json + hook di strumento + pre-commit. Doc: docs/REGIA.md.', true],
  ['F0 Fondamenta', 'Gestione', funzione, 'Redmine locale in Docker', 'docker/redmine/. Backup: docker/redmine/backup.sh.', true],
  ['F0 Fondamenta', 'Gestione', funzione, 'Pubblicazione del repository su GitHub', 'Scegliere account e indirizzo e-mail dei commit; primo push con OK esplicito.', false],
  ['F0 Fondamenta', 'Gestione', funzione, 'Voce MCP per il Redmine locale', 'Seconda voce MCP distinta da quella aziendale, con la chiave in docker/redmine/.env.', false],
  ['F0 Fondamenta', 'Gestione', funzione, 'Requisiti e casi d\'uso', 'docs/REQUISITI.md: scenari domestici, anziani, carichi; cosa resta fuori perimetro.', false],
  ['F0 Fondamenta', 'Sicurezza', funzione, 'Analisi dei rischi', 'ISO 13482 come guida di progetto. Pericoli, misure, limiti di forza e velocita\'.', false],
  ['F0 Fondamenta', 'Acquisti', funzione, 'Distinta base verificata con prezzi', 'docs/DISTINTA.md con fonti e tre scenari di costo.', false],
  ['F0 Fondamenta', 'Acquisti', funzione, 'Stampa 3D: stampante o servizio', 'Nessuna stampante disponibile: decidere tra acquisto e servizi di stampa.', false],
  ['F1 Simulazione', 'Software', funzione, 'Ambiente ROS 2 sulla workstation (Docker/WSL2)', 'Distro LTS da fissare dopo la verifica dei pacchetti Nav2, slam_toolbox, MoveIt.', false],
  ['F1 Simulazione', 'Meccanica', funzione, 'URDF del robot: base, colonna, braccio', 'Generato dal CAD come codice (cad/), una sola fonte per meccanica e simulazione.', false],
  ['F1 Simulazione', 'Software', funzione, 'Mondo Gazebo di una casa', 'Cucina, soggiorno, corridoio, porte; oggetti da prendere.', false],
  ['F1 Simulazione', 'Software', funzione, 'Navigazione in simulazione (SLAM + Nav2)', '', false],
  ['F1 Simulazione', 'Software', funzione, 'Braccio in simulazione (MoveIt 2)', '', false],
  ['F1 Simulazione', 'Sicurezza', funzione, 'Tabella delle skill e validatore deterministico', 'config/skill.json: classe di rischio, precondizioni, limiti. Il modello non comanda mai i motori.', false],
  ['F1 Simulazione', 'Software', funzione, 'Pianificatore LLM locale su skill simulate', 'llama-server sulla workstation, tool calling su un insieme chiuso di skill.', false],
  ['F1 Simulazione', 'Software', funzione, 'Collaudo: «porta l\'oggetto X in cucina» in simulazione', 'Uscita verificabile della fase F1.', false]
]

creati = 0
attivita.each do |fase, cat, tracker, oggetto, descr, fatto, valori|
  next if Issue.exists?(project: progetto, subject: oggetto)

  i = Issue.new(project: progetto, tracker: tracker, subject: oggetto, description: descr, author: admin,
                fixed_version: versioni[fase], category: categorie[cat], priority: priorita)
  i.custom_field_values = valori.transform_keys { |k| cf[k].id } if valori
  if fatto
    i.status = chiuso
    i.done_ratio = 100
  end
  i.save!
  creati += 1
end

puts "progetto=#{progetto.identifier} versioni=#{progetto.versions.count} categorie=#{progetto.issue_categories.count} " \
     "tracker=#{progetto.trackers.count} attivita=#{progetto.issues.count} (nuove #{creati})"
