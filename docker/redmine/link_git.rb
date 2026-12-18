# Links the project's git repository to Redmine. Idempotent.
# The repository is mounted read-only at /repos/garzone.git (see docker-compose.yml).
#
#   docker compose -f docker/redmine/docker-compose.yml cp docker/redmine/link_git.rb redmine:/tmp/link_git.rb
#   docker compose -f docker/redmine/docker-compose.yml exec -e REDMINE_SYS_KEY=<value from .env> redmine \
#     sh -c 'SECRET_KEY_BASE=$REDMINE_SECRET_KEY_BASE bin/rails runner /tmp/link_git.rb'

GITHUB = 'https://github.com/nemorfol/garzone'
project = Project.find_by!(identifier: 'garzone')
closed  = IssueStatus.where(is_closed: true).order(:position).first

Setting.enabled_scm = (Setting.enabled_scm | ['Git'])
Setting.autofetch_changesets = 1
Setting.commit_ref_keywords = 'refs,references,issue,rif'
Setting.commit_update_keywords = [
  { 'keywords' => 'fixes,closes,chiude', 'status_id' => closed.id.to_s, 'done_ratio' => '100' }
]

# lets the post-commit hook ask Redmine to read new commits (key from docker/redmine/.env)
if ENV['REDMINE_SYS_KEY'].to_s != ''
  Setting.sys_api_enabled = 1
  Setting.sys_api_key = ENV['REDMINE_SYS_KEY']
end

project.enabled_module_names = (project.enabled_module_names | ['repository'])

repo = project.repositories.find_by(identifier: 'garzone') ||
       Repository::Git.new(project: project, identifier: 'garzone', is_default: true)
repo.url = '/repos/garzone.git'
repo.path_encoding = 'UTF-8'
repo.save!

repo.fetch_changesets

# commits by the project owner are shown as the Redmine admin
admin = User.where(admin: true).order(:id).first
mapping = repo.committers.to_h { |name, _| [name, name.start_with?('nemorfol') ? admin.id.to_s : ''] }
repo.committer_ids = mapping unless mapping.empty?

unless project.homepage == GITHUB
  project.update_column(:homepage, GITHUB)
end

puts "repository: #{repo.url}  changesets: #{repo.changesets.count}"
repo.changesets.order(:committed_on).each do |c|
  puts "  #{c.revision[0, 7]}  #{c.user&.login || '-'}  #{c.comments.lines.first.strip}"
end
