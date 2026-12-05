require "dotenv"

module IOSConfig
  ROOT = File.expand_path("..", __dir__)
  Dotenv.load(File.join(ROOT, ".env.ios.local"))

  def self.required(name)
    value = ENV[name].to_s.strip
    raise "Missing #{name}; configure .env.ios.local or CI" if value.empty?
    value
  end

  def self.file(name)
    File.expand_path(required(name), ROOT)
  end

  def self.profiles
    app_id = required("IOS_APP_ID")
    {
      app_id => required("IOS_PROFILE_APP"),
      "#{app_id}.widget" => required("IOS_PROFILE_WIDGET"),
      "#{app_id}.share" => required("IOS_PROFILE_SHARE"),
    }
  end
end
