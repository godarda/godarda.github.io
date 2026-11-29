# Source for Ruby gems
source "https://rubygems.org"

# Core Jekyll engine for static site generation
gem "jekyll", "~> 4.4.1"

# GitHub Pages integration (includes Jekyll and supported plugins)
# Uncomment if deploying via GitHub Pages
# gem "github-pages", group: :jekyll_plugins

# Jekyll plugin group
group :jekyll_plugins do
  # Generates sitemap.xml for SEO and search engine indexing
  gem "jekyll-sitemap"
  # Required for Faraday v2.0+ middleware
  gem "faraday-retry"
end

# Platform-specific dependencies for Windows and JRuby
platforms :windows, :jruby do
  # Timezone support required by certain gems and environments
  gem "tzinfo", ">= 1", "< 3"
  # Timezone data for Windows platforms
  gem "tzinfo-data"
end

# File system watcher for Windows platforms
gem 'wdm', '~> 0.2.0' if Gem.win_platform?

# HTTP parser for JRuby compatibility
gem "http_parser.rb", "~> 0.6.0", platforms: [:jruby]

# Standard library gems (explicitly listed for compatibility or bundling)
gem "csv"           # CSV parsing and generation
if Gem.win_platform? && RUBY_VERSION.start_with?("4.0.")
  gem "json", "= 2.18.3" # Use Ruby 4.0's default JSON extension on Windows.
end
gem "logger"        # Logging utilities
gem "base64"        # Base64 encoding and decoding
gem "webrick"       # Required for Jekyll 4.x on Ruby 3.x
gem "net-http"      # Required for Faraday v2.0+ default adapter
