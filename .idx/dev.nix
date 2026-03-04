
{ pkgs, ... }: {
  # Specifies the Nixpkgs channel. "stable-24.05" provides a stable set of packages.
  channel = "stable-24.05";

  # Lists the packages to be installed in the environment.
  packages = [
    pkgs.nodejs_20  # Node.js version 20
    pkgs.firebase-tools # Added Firebase CLI for Firebase integration
  ];

  # Configuration for IDE extensions and workspace settings.
  idx = {
    # VS Code extensions to install from the Open VSX Registry.
    extensions = [
      "dbaeumer.vscode-eslint"  # ESLint for code quality
    ];

    # Commands to run at different stages of the workspace lifecycle.
    workspace = {
      # Runs once when the workspace is created.
      onCreate = {
        npm-install = "npm install";  # Installs npm dependencies
      };
      # Runs every time the workspace is (re)started.
      onStart = {
        # Starts the Node.js server.
        # The 'npm run dev' script is defined in 'package.json'.
        start-server = "npm run dev";
      };
    };
    
    # Configures web previews for the application.
    previews = {
      enable = true;
      previews = {
        # Defines a web preview named "web".
        web = {
          # The command to start the application.
          # It runs the "dev" script from package.json.
          command = ["npm", "run", "dev"];
          manager = "web";  # Specifies that this is a web preview
        };
      };
    };
  };
}
