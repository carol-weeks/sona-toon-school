# SPDX-License-Identifier: AGPL-3.0-or-later
{ lib, stdenv, gjs, gtk3, gobject-introspection, wrapGAppsHook3, gst_all_1, at-spi2-core
, gsettings-desktop-schemas, python3, espeak-ng, procps }:

stdenv.mkDerivation {
  pname = "sona-toon-school";
  version = "1.5.1";
  src = lib.cleanSource ./.;

  nativeBuildInputs = [ wrapGAppsHook3 gobject-introspection ];
  buildInputs = [
    gjs gtk3 at-spi2-core gsettings-desktop-schemas
    gst_all_1.gstreamer gst_all_1.gst-plugins-base gst_all_1.gst-plugins-good
  ];

  dontBuild = true;
  installPhase = ''
    runHook preInstall
    d=$out/share/sona-toon-school
    mkdir -p $d/www $d/linux $out/bin
    cp www/school.js www/stories.js www/sounds.js www/draw.js www/arcade.js www/music.js $d/www/
    cp linux/main.js linux/makesounds.js linux/speak_helper.py linux/app_voices.py $d/linux/
    cat > $out/bin/sona-toon-school <<SH
    #!${stdenv.shell}
    exec ${gjs}/bin/gjs $d/linux/main.js "\$@"
    SH
    chmod +x $out/bin/sona-toon-school
    install -Dm644 data/org.sona.ToonSchool.desktop $out/share/applications/org.sona.ToonSchool.desktop
    install -Dm644 data/org.sona.ToonSchool.svg $out/share/icons/hicolor/scalable/apps/org.sona.ToonSchool.svg
    runHook postInstall
  '';
  preFixup = ''
    gappsWrapperArgs+=(--prefix PATH : ${lib.makeBinPath [ python3 espeak-ng procps gjs ]})
  '';

  meta = {
    description = "Cartoon teachers teach reading, letters, math, stories and more, for blind and sighted learners";
    license = lib.licenses.agpl3Plus;
    mainProgram = "sona-toon-school";
    platforms = lib.platforms.linux;
  };
}
