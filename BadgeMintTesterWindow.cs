// Place under Assets/Editor/BadgeMintTesterWindow.cs
#if UNITY_EDITOR
using UnityEditor;
using UnityEngine;
using UnityEngine.Networking;
using System.Collections.Generic;
using System.Threading.Tasks;

public class BadgeMintTesterWindow : EditorWindow
{
    string recipient = "";
    string cid = "";
    string callableUrl = "https://us-central1-YOUR-PROJECT.cloudfunctions.net/mintSkillNFT"; // replace with region & project
    string apiKey = ""; // optional: if you front it with HTTPS trigger + API key

    Vector2 scroll;
    List<Texture2D> thumbs = new List<Texture2D>();
    string blockscoutApi = "https://blockscout.com/gnosis/chiado/api?module=account&action=tokennfttx&address=";
    string walletToView = "";

    [MenuItem("SteamSkills/Badge Mint Tester")]
    static void Open() => GetWindow<BadgeMintTesterWindow>("Badge Mint Tester");

    void OnGUI()
    {
        GUILayout.Label("Mint Badge (Firebase Callable)", EditorStyles.boldLabel);
        recipient = EditorGUILayout.TextField("Recipient Address", recipient);
        cid = EditorGUILayout.TextField("Metadata CID (ipfs://...)", cid);
        callableUrl = EditorGUILayout.TextField("Callable URL", callableUrl);
        apiKey = EditorGUILayout.TextField("API Key (optional)", apiKey);

        if (GUILayout.Button("Mint via Callable"))
        {
            _ = MintBadge();
        }

        GUILayout.Space(20);
        GUILayout.Label("NFT/SBT Gallery (Blockscout)", EditorStyles.boldLabel);
        walletToView = EditorGUILayout.TextField("Wallet", walletToView);
        if (GUILayout.Button("Refresh Gallery")) { _ = RefreshGallery(); }

        scroll = EditorGUILayout.BeginScrollView(scroll, GUILayout.Height(300));
        GUILayout.BeginHorizontal();
        foreach (var t in thumbs)
        {
            GUILayout.Label(t, GUILayout.Width(96), GUILayout.Height(96));
        }
        GUILayout.EndHorizontal();
        EditorGUILayout.EndScrollView();
    }

    async Task MintBadge()
    {
        var payload = new
        {
            data = new Dictionary<string, object> {
                {"recipientAddress", recipient },
                {"cid", cid }
            }
        };
        string json = JsonUtility.ToJson(payload);
        var req = UnityWebRequest.Put(callableUrl, json);
        req.method = "POST";
        req.SetRequestHeader("Content-Type", "application/json");
        if (!string.IsNullOrEmpty(apiKey)) req.SetRequestHeader("x-api-key", apiKey);
        var op = req.SendWebRequest();
        while (!op.isDone) await Task.Delay(50);
        if (req.result != UnityWebRequest.Result.Success)
            Debug.LogError("Mint error: " + req.error + " " + req.downloadHandler.text);
        else
            Debug.Log("Mint ok: " + req.downloadHandler.text);
    }

    async Task RefreshGallery()
    {
        thumbs.Clear();
        string url = blockscoutApi + walletToView;
        var req = UnityWebRequest.Get(url);
        var op = req.SendWebRequest();
        while (!op.isDone) await Task.Delay(50);
        if (req.result != UnityWebRequest.Result.Success)
        {
            Debug.LogError(req.error);
            return;
        }
        var json = req.downloadHandler.text;
        // very naive parse for tokenURI strings
        int idx = 0;
        for (int i = 0; i < 10; i++) // limit
        {
            idx = json.IndexOf(""tokenURI"", idx);
            if (idx < 0) break;
            int q1 = json.IndexOf(""", idx + 10);
            int q2 = json.IndexOf(""", q1 + 1);
            string uri = json.Substring(q1 + 1, q2 - q1 - 1);
            idx = q2 + 1;
            if (uri.StartsWith("ipfs://")) uri = "https://ipfs.io/ipfs/" + uri.Substring(7);
            // fetch metadata -> image
            await FetchImage(uri);
        }
        Repaint();
    }

    async Task FetchImage(string metadataUrl)
    {
        var req = UnityWebRequest.Get(metadataUrl);
        var op = req.SendWebRequest();
        while (!op.isDone) await Task.Delay(50);
        if (req.result != UnityWebRequest.Result.Success) return;
        string t = req.downloadHandler.text;
        int i = t.IndexOf(""image"");
        if (i < 0) return;
        int c = t.IndexOf(":", i);
        int q1 = t.IndexOf(""", c + 1);
        int q2 = t.IndexOf(""", q1 + 1);
        string imgUrl = t.Substring(q1 + 1, q2 - q1 - 1);
        if (imgUrl.StartsWith("ipfs://")) imgUrl = "https://ipfs.io/ipfs/" + imgUrl.Substring(7);

        var imgReq = UnityWebRequestTexture.GetTexture(imgUrl);
        var op2 = imgReq.SendWebRequest();
        while (!op2.isDone) await Task.Delay(50);
        if (imgReq.result != UnityWebRequest.Result.Success) return;
        var tex = DownloadHandlerTexture.GetContent(imgReq);
        thumbs.Add(tex);
    }
}
#endif
