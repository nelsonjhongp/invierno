using System;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Invierno")]
[assembly: AssemblyProduct("Invierno")]
[assembly: AssemblyVersion("1.0.0.0")]
static class Invierno {
    [System.Runtime.InteropServices.DllImport("user32.dll")]
    static extern bool SetProcessDPIAware();
    static Stream Resource(string id) {
        return Assembly.GetExecutingAssembly().GetManifestResourceStream(id);
    }
    static Assembly Resolve(object sender, ResolveEventArgs e) {
        var id = new AssemblyName(e.Name).Name;
        if (id!="Microsoft.Web.WebView2.Core" && id!="Microsoft.Web.WebView2.WinForms") return null;
        using (var input=Resource(id))
        using (var data=new MemoryStream()) {
            input.CopyTo(data);
            return Assembly.Load(data.ToArray());
        }
    }
    [STAThread]
    static void Main(string[] args) {
        AppDomain.CurrentDomain.AssemblyResolve += Resolve;
        SetProcessDPIAware();
        Application.EnableVisualStyles();
        if(args.Length==1 && args[0]=="--licencias"){
            using(var text=new StreamReader(Resource("licencias"))){
                var notice=new Form {Text="Invierno · Licencias",ClientSize=new Size(740,520)};
                notice.Controls.Add(new TextBox {Dock=DockStyle.Fill,ReadOnly=true,Multiline=true,ScrollBars=ScrollBars.Vertical,Text=text.ReadToEnd().Replace("\r","").Replace("\n","\r\n")});
                Application.Run(notice);
            }
            return;
        }
        Application.SetCompatibleTextRenderingDefault(false);
        Run(args.Length==1 && args[0]=="--prueba");
    }
    static void Run(bool test) {
        var home=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"InviernoBase");
        var window=new Form { Text="Invierno", BackColor=Color.FromArgb(24,26,33),
            ClientSize=new Size(1120,700),WindowState=FormWindowState.Maximized,MinimumSize=new Size(640,400),
            StartPosition=FormStartPosition.CenterScreen, Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath) };
        if(test){window.Opacity=0;window.ShowInTaskbar=false;}
        var view=new WebView2 { Dock=DockStyle.Fill, DefaultBackgroundColor=window.BackColor };
        window.Controls.Add(view);
        var runtime=Path.Combine(home,"loader-1.0.4402.50");
        window.Shown+=async (sender,e)=>{
          try {
            Directory.CreateDirectory(runtime);
            var dll=Path.Combine(runtime,"WebView2Loader.dll");
            using(var source=Resource("loader"))
            using(var data=new MemoryStream()){
                source.CopyTo(data);
                var bytes=data.ToArray();
                if(!File.Exists(dll)||!System.Linq.Enumerable.SequenceEqual(File.ReadAllBytes(dll),bytes)) File.WriteAllBytes(dll,bytes);
            }
            CoreWebView2Environment.SetLoaderDllFolderPath(runtime);
            var log=Path.Combine(home,"prueba.txt");
            if(test)File.WriteAllText(log,"Inicio");
            var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(home,test?"Prueba":"Perfil"),
                test?new CoreWebView2EnvironmentOptions("--disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows"):null);
            if(test)File.AppendAllText(log," entorno");
            await view.EnsureCoreWebView2Async(env);
            var web=view.CoreWebView2;
            if(test)File.AppendAllText(log," listo");
            web.Settings.AreDefaultContextMenusEnabled=false;
            web.Settings.AreDevToolsEnabled=false;
            web.Settings.IsStatusBarEnabled=false;
            web.Settings.IsZoomControlEnabled=false;
            web.Settings.AreBrowserAcceleratorKeysEnabled=false;
            web.NewWindowRequested+=(s,a)=>a.Handled=true;
            var original=window.Bounds;
            var state=window.WindowState;
            web.ContainsFullScreenElementChanged+=(s,a)=>{
                if(web.ContainsFullScreenElement){
                    original=window.WindowState==FormWindowState.Normal?window.Bounds:window.RestoreBounds;
                    state=window.WindowState;
                    var screen=Screen.FromControl(window);
                    window.WindowState=FormWindowState.Normal;
                    window.FormBorderStyle=FormBorderStyle.None;
                    window.Bounds=screen.Bounds;
                }else{
                    window.FormBorderStyle=FormBorderStyle.Sizable;
                    window.Bounds=original;
                    window.WindowState=state;
                }
            };
            const string url="https://invierno.invalid/";
            web.NavigationStarting+=(s,a)=>{a.Cancel=a.Uri!=url;};
            web.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
            web.WebResourceRequested+=(s,a)=>{
                if(a.Request.Uri==url){
                    if(test)File.AppendAllText(log," datos");
                    var input=Resource("paseo");
                    input.Seek(-4,SeekOrigin.End);
                    int length=new BinaryReader(input).ReadInt32();
                    input.Position=0;
                    var stream=new MemoryStream(length);
                    using(var compressed=new GZipStream(input,CompressionMode.Decompress))compressed.CopyTo(stream);
                    stream.Position=0;
                    a.Response=env.CreateWebResourceResponse(stream,200,"OK","Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store");
                }else if(a.Request.Uri.StartsWith("https:")||a.Request.Uri.StartsWith("http:")){
                    a.Response=env.CreateWebResourceResponse(null,404,"Not Found","");
                }
            };
            web.NavigationCompleted+=(s,a)=>{if(test)File.AppendAllText(log," pagina "+a.WebErrorStatus);};
            if(test){
                await web.CallDevToolsProtocolMethodAsync("Network.enable","{}");
                await web.CallDevToolsProtocolMethodAsync("Network.emulateNetworkConditions","{\"offline\":true,\"latency\":0,\"downloadThroughput\":0,\"uploadThroughput\":0}");
            }
            web.Navigate(url);
            view.Focus();
            if(test){
                for(int i=0;i<45;i++){
                    await Task.Delay(350);
                    if(i==2)File.AppendAllText(log,await web.ExecuteScriptAsync("document.title+' '+document.body.innerText.slice(0,100)"));
                    if(await web.ExecuteScriptAsync("!!document.querySelector('button.comenzar:enabled')")=="true")break;
                }
                var result=await web.ExecuteScriptAsync("document.title+' '+document.body.innerText.slice(0,70)+' '+!!document.querySelector('canvas')");
                foreach(string type in new[]{"mousePressed","mouseReleased"})
                    await web.CallDevToolsProtocolMethodAsync("Input.dispatchMouseEvent","{\"type\":\""+type+"\",\"x\":400,\"y\":300,\"button\":\"left\",\"clickCount\":1}");
                await Task.Delay(1400);
                result+=" ventana="+window.WindowState;
                result+=await web.ExecuteScriptAsync("JSON.stringify({online:navigator.onLine,discos:collection.length,pistas:collection.flatMap(a=>a.songs||[a]).length,cuadros:cuadros.length,raton:!!document.pointerLockElement})");
                await web.ExecuteScriptAsync("window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP'}))");
                var ok=await web.ExecuteScriptAsync("!!document.querySelector('#pausa[open]') && !navigator.onLine");
                result+=" pausa="+ok;
                await web.ExecuteScriptAsync("document.querySelector('#pausa .seguir').click()");
                await Task.Delay(350);
                var resumed=await web.ExecuteScriptAsync("!!document.querySelector('#pausa:not([open])') && document.querySelector('body>button').hidden");
                File.WriteAllText(Path.Combine(home,"prueba.txt"),result+" continuar="+resumed);
                Environment.ExitCode=ok=="true"&&resumed=="true"?0:1;
                window.Close();
            }
          } catch(Exception err) {
            if(test)File.WriteAllText(Path.Combine(home,"prueba.txt"),err.ToString());
            else MessageBox.Show("No se pudo iniciar Invierno. Comprueba que Microsoft Edge WebView2 Runtime esté instalado.\n\n"+err.Message,"Invierno");
            Environment.ExitCode=1;
            window.Close();
          }
        };
        Application.Run(window);
    }
}
