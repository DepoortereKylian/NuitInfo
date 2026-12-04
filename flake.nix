{
  description = "Environnement de développement Flask (NuitInfo)";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };

  outputs = { self, nixpkgs }:
    let
      systems = [
        "x86_64-linux"
        "aarch64-linux"
        "x86_64-darwin"
        "aarch64-darwin"
      ];
      forAllSystems = nixpkgs.lib.genAttrs systems;
    in
    {
      devShells = forAllSystems (system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
          pythonEnv = pkgs.python3.withPackages (ps: with ps; [
            # Backend
            flask
            gunicorn
            flask-sqlalchemy
            flask-migrate

            # Configuration
            python-dotenv

            # API externes
            requests

            # Formulaires et sécurité
            flask-wtf
            email-validator

            # Tests
            pytest
          ]);
        in
        {
          default = pkgs.mkShell {
            packages = [
              pythonEnv
            ];

            shellHook = ''
              echo "Environnement Python/Flask prêt ($(python --version))"
            '';
          };
        }
      );
    };
}
