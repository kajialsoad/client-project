package com.live.luplive.chat.activity

import android.Manifest
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.MediaStore
import android.text.Editable
import android.text.TextWatcher
import android.util.Log
import android.view.LayoutInflater
import android.view.View
import android.view.View.GONE
import android.view.View.VISIBLE
import android.widget.Toast
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.widget.AppCompatImageView
import androidx.core.app.ActivityCompat
import androidx.core.app.ActivityOptionsCompat
import androidx.core.content.ContextCompat
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.databinding.DataBindingUtil
import androidx.lifecycle.ViewModelProvider
import androidx.recyclerview.widget.LinearLayoutManager
import com.bumptech.glide.Glide
import com.google.gson.Gson
import com.google.gson.JsonObject
import com.live.luplive.BuildConfig
import com.live.luplive.R
import com.live.luplive.RayziUtils
import com.live.luplive.SessionManager
import com.live.luplive.activity.BaseActivity
import com.live.luplive.bottomsheets.BottomSheetReport
import com.live.luplive.bottomsheets.BottomSheetReportOption
import com.live.luplive.chat.modelclass.ChatItem
import com.live.luplive.chat.modelclass.ChatSuggestion
import com.live.luplive.chat.modelclass.ChatUserListRoot
import com.live.luplive.chat.modelclass.UploadImageRoot
import com.live.luplive.chat.viewmodel.ChatViewModel
import com.live.luplive.chat.viewmodel.adapter.ChatAdapter
import com.live.luplive.chat.viewmodel.adapter.ChatSuggestionAdapter
import com.live.luplive.databinding.ActivityChatBinding
import com.live.luplive.guestuser.activity.GuestActivity
import com.live.luplive.live.activity.HostPKLiveActivity
import com.live.luplive.live.activity.WatchAudioLiveActivity
import com.live.luplive.live.fragment.EmojiBottomSheetFragment
import com.live.luplive.live.model.GiftRoot
import com.live.luplive.live.model.LiveStreamRoot
import com.live.luplive.live.model.PkAudioLiveUserRoot
import com.live.luplive.live.viewModel.EmojiSheetViewModel
import com.live.luplive.modelclass.GuestProfileRoot
import com.live.luplive.modelclass.RestResponse
import com.live.luplive.modelclass.UserRoot
import com.live.luplive.popups.PopupBuilder
import com.live.luplive.retrofit.Const
import com.live.luplive.retrofit.RetrofitBuilder
import com.live.luplive.retrofit.UserApiCall
import com.live.luplive.share.RoomInviteHelper
import com.live.luplive.socket.ChatHandler
import com.live.luplive.socket.MySocketManager
import com.live.luplive.utils.SvgaCacheManager
import com.live.luplive.viewModel.ViewModelFactory
import com.opensource.svgaplayer.SVGADrawable
import com.opensource.svgaplayer.SVGAImageView
import com.opensource.svgaplayer.SVGAParser
import com.opensource.svgaplayer.SVGAVideoEntity
import com.yalantis.ucrop.UCrop
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.MultipartBody
import okhttp3.RequestBody
import okhttp3.RequestBody.Companion.asRequestBody
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONException
import org.json.JSONObject
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response
import java.io.File
import java.net.MalformedURLException
import java.net.URL
import java.text.NumberFormat
import java.util.*

class ChatActivity : BaseActivity() {

    companion object {
        private const val TAG = "ChatActivity"
        private const val SAMPLE_CROPPED_IMAGE_NAME = "cropimage"
        @JvmField
        var otherUserId: String = ""
        @JvmField
        var isOPEN: Boolean = false

        @JvmStatic
        fun dpToPx(context: Context, dp: Int): Int {
            val density = context.resources.displayMetrics.density
            return Math.round(dp * density)
        }
    }

    private lateinit var binding: ActivityChatBinding
    private var isSend = false
    private lateinit var viewModel: ChatViewModel
    private var guestUser: GuestProfileRoot.User? = null
    private var chatUserItem: ChatUserListRoot.ChatUserItem? = null
    private var picturePath: String? = null
    private var selectedImage: Uri? = null

    private var giftViewModel: EmojiSheetViewModel? = null
    private var emojiBottomsheetFragment: EmojiBottomSheetFragment? = null
    private lateinit var pickImageLauncher: ActivityResultLauncher<PickVisualMediaRequest>
    private lateinit var cropImageLauncher: ActivityResultLauncher<Intent>

    private var lastReceivedChat: ChatItem? = null

    private val chatHandler = object : ChatHandler {
        override fun onChat(args: Array<Any>?) {
            if (args == null || args.isEmpty() || args[0] == null) return

            runOnUiThread {
                val item = Gson().fromJson(args[0].toString(), ChatItem::class.java) ?: return@runOnUiThread

                if (item.topic == null || item.topic != viewModel.chatTopic) {
                    Log.d(TAG, "Ignored message for another topic: ${item.topic}")
                    return@runOnUiThread
                }

                if (lastReceivedChat != null && lastReceivedChat?.id != null && lastReceivedChat?.id == item.id) {
                    Log.d(TAG, "Duplicate chat skipped (id).")
                    return@runOnUiThread
                }

                syncRelationshipCardsFromIncomingMessage(item)
                lastReceivedChat = item
                viewModel.chatAdapter?.addSingleChat(item)
                binding.rvChat.scrollToPosition(0)
                isSend = true
            }
        }

        private val giftQueue: Queue<JSONObject> = LinkedList()
        private var isGiftDisplaying = false

        override fun chatOrCallGiftSent(args: Array<Any>?) {
            runOnUiThread {
                try {
                    if (args == null || args.isEmpty() || args[0] == null) return@runOnUiThread

                    val raw = args[0].toString()
                    Log.d(TAG, "chatOrCallGiftSent payload: $raw")

                    val root = JSONObject(raw)
                    val data = root.optJSONObject("data") ?: return@runOnUiThread

                    val eventType = data.optString("eventType", "")
                    if (!"chat".equals(eventType, ignoreCase = true)) return@runOnUiThread

                    if (data.has("gift")) {
                        giftQueue.add(data)
                        if (!isGiftDisplaying) processNextGift()
                    }

                    val senderId = data.optString("senderId", "")
                    val giftStr = data.optString("gift", null)
                    val giftCount = data.optInt("giftCount", 1)

                    var giftItem: GiftRoot.GiftItem? = null
                    if (giftStr != null && giftStr.trim().startsWith("{")) {
                        giftItem = Gson().fromJson(giftStr, GiftRoot.GiftItem::class.java)
                    } else {
                        val giftObj = data.optJSONObject("gift")
                        if (giftObj != null) {
                            giftItem = Gson().fromJson(giftObj.toString(), GiftRoot.GiftItem::class.java)
                        }
                    }
                    if (giftItem != null) {
                        giftItem.count = giftCount
                    }

                    val senderIdStr = data.opt("senderId").toString()
                    val localIdStr = sessionManager.user.id.toString()

                    if (giftItem != null && senderIdStr == localIdStr) {
                        val cost = (giftItem.coin * giftItem.count).toDouble()
                        val current = sessionManager.user.diamond
                        val newBalance = Math.max(0.0, current - cost)

                        val nf = NumberFormat.getInstance(Locale.US).apply {
                            maximumFractionDigits = 2
                            minimumFractionDigits = 2
                        }

                        val user = sessionManager.user
                        user.diamond = newBalance
                        sessionManager.saveUser(user)

                        giftViewModel?.localUserCoin?.value = newBalance

                        Log.d(TAG, "Diamonds deducted, new balance ==> ${nf.format(newBalance)}")
                    }
                } catch (e: Exception) {
                    Log.e(TAG, "chatOrCallGiftSent error", e)
                }
            }
        }

        private fun processNextGift() {
            if (giftQueue.isEmpty()) {
                isGiftDisplaying = false
                return
            }
            isGiftDisplaying = true
            val giftJson = giftQueue.poll() ?: run {
                processNextGift()
                return
            }
            try {
                val giftObj = giftJson.opt("gift") ?: run {
                    processNextGift()
                    return
                }
                val giftData = Gson().fromJson(giftObj.toString(), GiftRoot.GiftItem::class.java) ?: run {
                    processNextGift()
                    return
                }

                var finalGiftLink: String? = null
                val giftItemList = sessionManager.getGiftsList(giftData.category)
                if (giftItemList != null) {
                    for (item in giftItemList) {
                        if (item != null && item.id != null && item.id == giftData.id) {
                            finalGiftLink = BuildConfig.BASE_URL + item.image
                            break
                        }
                    }
                }

                val senderIdForChat = giftJson.optString("senderId", "")
                if (sessionManager.user.id != senderIdForChat) {
                    addGiftToChatList(giftData, senderIdForChat)
                    binding.rvChat.scrollToPosition(0)
                }

                if (giftData.type == 2) {
                    handleSVGAGift(finalGiftLink, giftJson, giftData)
                } else if (giftData.type == 0 || giftData.type == 1) {
                    displayImageGift(finalGiftLink, giftJson, giftData)
                } else {
                    processNextGift()
                }
            } catch (e: Exception) {
                e.printStackTrace()
                processNextGift()
            }
        }

        private fun displayImageGift(giftLink: String?, jsonObject: JSONObject, giftData: GiftRoot.GiftItem) {
            if (isDestroyed || isFinishing) {
                processNextGift()
                return
            }
            Glide.with(this@ChatActivity).load(giftLink).into(binding.imgGift)
            Glide.with(this@ChatActivity).load(RayziUtils.getImageFromNumber(giftData.count)).into(binding.imgGiftCount)
            val name = jsonObject.optString("userName", "")
            binding.tvGiftUserName.text = name + getString(R.string.sent_a_gift)
            binding.lytGift.visibility = VISIBLE
            binding.tvGiftUserName.visibility = VISIBLE

            Handler(Looper.getMainLooper()).postDelayed({
                binding.lytGift.visibility = GONE
                binding.tvGiftUserName.visibility = GONE
                binding.tvGiftUserName.text = ""
                binding.imgGift.setImageDrawable(null)
                binding.imgGiftCount.setImageDrawable(null)
                processNextGift()
            }, 4000)
        }

        private fun handleSVGAGift(giftLink: String?, jsonObject: JSONObject, giftData: GiftRoot.GiftItem) {
            binding.lytGift.visibility = GONE
            binding.tvGiftUserName.visibility = GONE
            binding.svgaImage.visibility = VISIBLE
            val imageView = binding.svgaImage

            SvgaCacheManager.decodeSvgaFromCache(this@ChatActivity, giftLink!!, object : SVGAParser.ParseCompletion {
                override fun onComplete(svgaVideoEntity: SVGAVideoEntity) {
                    Log.d(TAG, "Loaded SVGA: $giftLink")
                    val drawable = SVGADrawable(svgaVideoEntity)
                    imageView.setImageDrawable(drawable)
                    imageView.startAnimation()

                    binding.lytSvgagift.visibility = VISIBLE
                    val name = jsonObject.optString("userName", "")
                    binding.tvSvgaGiftUserName.text = name + " " + getString(R.string.sent_a_gift)
                    Glide.with(binding.imgSvgaGiftCount)
                        .load(RayziUtils.getImageFromNumber(giftData.count))
                        .into(binding.imgSvgaGiftCount)

                    val duration = svgaVideoEntity.frames * 1000L / 15 // standard 15 fps default fallback if not found

                    Handler(Looper.getMainLooper()).postDelayed({
                        binding.lytSvgagift.visibility = GONE
                        imageView.clear()
                        imageView.visibility = GONE
                        processNextGift()
                    }, duration)
                }

                override fun onError() {
                    try {
                        val parser = SVGAParser(this@ChatActivity)
                        parser.decodeFromURL(URL(giftLink), object : SVGAParser.ParseCompletion {
                            override fun onComplete(svgaVideoEntity: SVGAVideoEntity) {
                                val drawable = SVGADrawable(svgaVideoEntity)
                                imageView.setImageDrawable(drawable)
                                imageView.startAnimation()

                                binding.lytSvgagift.visibility = VISIBLE
                                val name = jsonObject.optString("userName", "")
                                binding.tvSvgaGiftUserName.text = name + " " + getString(R.string.sent_a_gift)
                                Glide.with(binding.imgSvgaGiftCount)
                                    .load(RayziUtils.getImageFromNumber(giftData.count))
                                    .into(binding.imgSvgaGiftCount)

                                val duration = svgaVideoEntity.frames * 1000L / 15

                                Handler(Looper.getMainLooper()).postDelayed({
                                    binding.lytSvgagift.visibility = GONE
                                    imageView.clear()
                                    imageView.visibility = GONE
                                    processNextGift()
                                }, duration)
                            }

                            override fun onError() {
                                processNextGift()
                            }
                        })
                    } catch (e: MalformedURLException) {
                        e.printStackTrace()
                        processNextGift()
                    }
                }
            })
        }
    }

    private fun syncRelationshipCardsFromIncomingMessage(item: ChatItem?) {
        if (item == null || item.relationshipMeta == null || !::viewModel.isInitialized || viewModel.chatAdapter == null) {
            return
        }

        val meta = item.relationshipMeta
        val requestId = meta.requestId
        val status = meta.status
        if (requestId == null || requestId.trim().isEmpty() || status == null || status.trim().isEmpty()) {
            return
        }

        val safeStatus = status.trim().lowercase(Locale.US)
        if (safeStatus != "pending") {
            viewModel.chatAdapter?.syncRelationshipCardState(requestId, safeStatus, false)
        }
    }

    override fun onStart() {
        super.onStart()
        isOPEN = true
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = DataBindingUtil.setContentView(this, R.layout.activity_chat)

        ViewCompat.setOnApplyWindowInsetsListener(binding.topLayout) { v, insets ->
            val sb = insets.getInsets(WindowInsetsCompat.Type.statusBars())
            v.setPadding(v.paddingLeft, sb.top, v.paddingRight, v.paddingBottom)
            insets
        }

        ViewCompat.setOnApplyWindowInsetsListener(binding.rvChat) { v, insets ->
            val nb = insets.getInsets(WindowInsetsCompat.Type.navigationBars())
            v.setPadding(v.paddingLeft, v.paddingTop, v.paddingRight, nb.bottom)
            insets
        }

        ViewCompat.setOnApplyWindowInsetsListener(binding.lytBottom) { v, insets ->
            val imeInsets = insets.getInsets(WindowInsetsCompat.Type.ime())
            val navInsets = insets.getInsets(WindowInsetsCompat.Type.navigationBars())
            val basePadding = (12 * resources.displayMetrics.density).toInt()
            val bottom = Math.max(imeInsets.bottom, navInsets.bottom) + basePadding
            v.setPadding(v.paddingLeft, v.paddingTop, v.paddingRight, bottom)
            insets
        }

        val c = WindowInsetsControllerCompat(window, window.decorView)
        c.isAppearanceLightStatusBars = true

        sessionManager = SessionManager(this)
        viewModel = ViewModelProvider(this, ViewModelFactory(ChatViewModel())).get(ChatViewModel::class.java)
        viewModel.chatAdapter = ChatAdapter()
        binding.rvChat.adapter = viewModel.chatAdapter
        binding.viewmodel = viewModel

        pickImageLauncher = registerForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
            if (uri != null) {
                selectedImage = uri
                startCropActivity(uri)
            } else {
                Log.i(TAG, "onCreate: No image selected")
            }
        }

        cropImageLauncher = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            if (result.resultCode == RESULT_OK && result.data != null) {
                val resultUri = UCrop.getOutput(result.data!!)
                if (resultUri != null) {
                    selectedImage = resultUri
                    picturePath = getRealPathFromURI(resultUri)
                    showAndUploadImage(resultUri)
                }
            } else if (result.resultCode == UCrop.RESULT_ERROR) {
                val cropError = UCrop.getError(result.data!!)
                if (cropError != null) {
                    Toast.makeText(this, cropError.message, Toast.LENGTH_LONG).show()
                }
            }
        }

        setupSocketHandler()
        initView()
        loadChatSuggestions()
        handleIntent()
        observeViewModel()
    }

    private fun loadChatSuggestions() {
        userApiCall.getChatSuggestions(object : UserApiCall.OnChatSuggestionsListener {
            override fun onSuggestionsFetched(suggestions: List<ChatSuggestion.DataItem>?) {
                if (suggestions != null && suggestions.isNotEmpty()) {
                    val adapter = ChatSuggestionAdapter(suggestions) { message ->
                        binding.etChat.setText(message)
                        binding.etChat.setSelection(message.length)
                        binding.tvSend.performClick()
                    }
                    binding.rvChatSuggestions.visibility = VISIBLE
                    binding.rvChatSuggestions.adapter = adapter
                    binding.rvChatSuggestions.layoutManager = LinearLayoutManager(this@ChatActivity, LinearLayoutManager.HORIZONTAL, false)
                }
            }

            override fun onFailure() {
                Log.e("ChatActivity", "Failed to load chat suggestions")
            }
        })
    }

    private fun handleIntent() {
        val intent = intent
        val chatRootStr = intent.getStringExtra(Const.CHATROOM)

        if (chatRootStr != null && chatRootStr.isNotEmpty()) {
            val chatRoot = Gson().fromJson(chatRootStr, ChatUserListRoot.ChatUserItem::class.java)
            chatUserItem = chatRoot
            otherUserId = chatRoot.userId
            userApiCall.getGuestProfile(chatRoot.userId, object : UserApiCall.OnGuestUserApiListener {
                override fun onUserGot(user: GuestProfileRoot.User) {
                    guestUser = user
                    if (!isFinishing) {
                        binding.imgUser.setUserImage(guestUser?.image, guestUser?.avatarFrameImage, 10)
                    }
                }

                override fun onFailure() {}
            })

            if (!isFinishing) {
                binding.imgUser.setUserImage(chatRoot.image, chatRoot.avatarFrameImage, 10)
            }
            binding.tvUserName.text = chatRoot.name
            viewModel.chatAdapter?.initGuestUser(chatRoot.name, chatRoot.image, chatRoot.avatarFrameImage)

            viewModel.chatTopic = chatRoot.topic
            initListener()
            viewModel.getOldChat(false)

            binding.btnCamera.setOnClickListener { choosePhoto() }
        }

        val userStr = intent.getStringExtra(Const.USER)
        if (userStr != null && userStr.isNotEmpty()) {
            guestUser = Gson().fromJson(userStr, GuestProfileRoot.User::class.java)
            otherUserId = guestUser?.userId ?: ""

            if (!isFinishing) {
                binding.imgUser.setUserImage(guestUser?.image, guestUser?.avatarFrameImage, 10)
            }
            binding.tvUserName.text = guestUser?.name
            userApiCall.createChatTopic(sessionManager.user.id, guestUser?.userId, object : UserApiCall.OnChatTopicCreateLister {
                override fun onTopicCreated(topic: String?) {
                    viewModel.chatTopic = topic
                    initListener()
                    viewModel.getOldChat(false)
                }
            })
        }

        binding.btnVideoCall.visibility = VISIBLE
    }

    private fun observeViewModel() {
        viewModel.lastMessageId.observe(this) { lastMessageId ->
            if (lastMessageId != null) {
                val jsonObject = JSONObject()
                try {
                    jsonObject.put("messageId", lastMessageId)
                    MySocketManager.getInstance().socket.emit("messageReadStatus", jsonObject)
                } catch (e: JSONException) {
                    throw RuntimeException(e)
                }
            }
        }

        viewModel.isLoadingComplete.observe(this) { aBoolean ->
            if (aBoolean) {
                binding.swipeRefresh.finishRefresh()
                binding.swipeRefresh.finishLoadMore()
                if (viewModel.start == 0) {
                    binding.rvChat.postDelayed({ binding.rvChat.scrollToPosition(0) }, 100)
                }
            }
        }

        viewModel.sendBtnEnable.observe(this) { enabled ->
            binding.tvSend.setImageResource(
                if (enabled) R.drawable.ic_send_white else R.drawable.ic_microphone_white
            )
        }
    }

    private fun initView() {
        giftViewModel = ViewModelProvider(this, ViewModelFactory(EmojiSheetViewModel())).get(EmojiSheetViewModel::class.java)
        giftViewModel?.initEmojiSheet(this)
        giftViewModel?.getGiftCategory()
        emojiBottomsheetFragment = EmojiBottomSheetFragment()
        binding.imggift2.setOnClickListener {
            if (emojiBottomsheetFragment?.isAdded == false) {
                emojiBottomsheetFragment?.show(supportFragmentManager, "emojiSheet")
            }
        }

        giftViewModel?.finalGift?.observe(this) { giftItem ->
            if (giftItem == null) return@observe

            val count = giftItem.count
            val totalCost = giftItem.coin * count
            val current = sessionManager.user.diamond

            if (current < totalCost) {
                Toast.makeText(this@ChatActivity, getString(R.string.you_not_have_enough_diamonds_to_send_gift), Toast.LENGTH_SHORT).show()
                return@observe
            }
            try {
                val jsonObject = JSONObject()
                jsonObject.put("senderId", sessionManager.user.id)
                jsonObject.put("receiverId", otherUserId)
                jsonObject.put("chatTopicId", viewModel.chatTopic)
                jsonObject.put("giftId", giftItem.id)
                jsonObject.put("giftCount", giftItem.count)
                jsonObject.put("eventType", "chat")
                jsonObject.put("userName", sessionManager.user.name)
                jsonObject.put("receiverUserName", guestUser?.name)
                jsonObject.put("coin", giftItem.coin * giftItem.count)
                jsonObject.put("gift", Gson().toJson(giftItem))

                val totalDiamond = sessionManager.user.diamond

                if (totalDiamond >= totalCost) {
                    MySocketManager.getInstance().socket.emit(Const.EVENT_CHAT_OR_CALL_GIFT_SENT, jsonObject)

                    val giftChat = ChatItem().apply {
                        senderId = sessionManager.user.id
                        messageType = "chatGift"
                        giftsvgaImage = giftItem.svgaImage
                        giftImage = giftItem.image
                        type = giftItem.type
                    }

                    viewModel.chatAdapter?.addSingleChat(giftChat)
                    binding.rvChat.scrollToPosition(0)
                } else {
                    Toast.makeText(this@ChatActivity, getString(R.string.you_not_have_enough_diamonds_to_send_gift), Toast.LENGTH_SHORT).show()
                }
            } catch (e: JSONException) {
                throw RuntimeException(e)
            }
        }

        binding.rvChat.setHasFixedSize(true)
        binding.rvChat.setItemViewCacheSize(20)
        viewModel.chatAdapter?.initLocalUser(sessionManager.user.name, sessionManager.user.image, sessionManager.user.avatarFrameImage)
        viewModel.chatAdapter?.initLocalUserId(sessionManager.user.id)

        val layoutManager = LinearLayoutManager(this)
        layoutManager.reverseLayout = true
        layoutManager.stackFromEnd = true
        binding.rvChat.layoutManager = layoutManager

        binding.ivBack.setOnClickListener { onBackPressed() }
        binding.ivBack.scaleX = if (isRTL(this)) -1f else 1f

        binding.etChat.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                viewModel.sendBtnEnable.postValue(!s.toString().isEmpty())
            }
            override fun afterTextChanged(s: Editable?) {}
        })

        binding.tvSend.setOnClickListener {
            val message = binding.etChat.text.toString().trim()
            if (message.isEmpty()) {
                Toast.makeText(this, "Voice messaging coming soon!", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            binding.etChat.setText("")

            try {
                val jsonObject = JSONObject()
                jsonObject.put("senderId", sessionManager.user.id)
                jsonObject.put("messageType", "message")
                jsonObject.put("topic", viewModel.chatTopic)
                jsonObject.put("message", message)

                MySocketManager.getInstance().socket.emit(Const.EVENT_CHAT, jsonObject)
            } catch (e: JSONException) {
                e.printStackTrace()
            }
        }

        binding.swipeRefresh.setOnRefreshListener { viewModel.getOldChat(true) }

        val rootView = findViewById<View>(android.R.id.content)
        rootView.viewTreeObserver.addOnGlobalLayoutListener {
            val heightDiff = rootView.rootView.height - rootView.height
            if (heightDiff > dpToPx(this@ChatActivity, 200)) {
                binding.rvChat.post { binding.rvChat.scrollToPosition(0) }
            }
        }
    }

    private fun addGiftToChatList(giftData: GiftRoot.GiftItem, senderId: String) {
        val ci = ChatItem().apply {
            this.senderId = senderId
            this.messageType = "chatGift"
            this.giftsvgaImage = giftData.svgaImage
            this.giftImage = giftData.image
            this.type = giftData.type
        }
        viewModel.chatAdapter?.addSingleChat(ci)
    }

    private fun setupSocketHandler() {
        MySocketManager.getInstance().addChatHandler(chatHandler)
    }

    private fun initListener() {
        binding.imgUser.setOnClickListener {
            if (guestUser != null) {
                startActivity(Intent(this, GuestActivity::class.java).putExtra(Const.USERID, guestUser?.userId))
            }
        }

        viewModel.chatAdapter?.onChatItemClickLister = object : ChatAdapter.OnChatItemClickLister {
            override fun onLongPress(chatDummy: ChatItem, position: Int) {
                PopupBuilder(this@ChatActivity).deletePopup(getString(R.string.message_delete_confirmation), object : PopupBuilder.OnMultiButtonPopupLister {
                    override fun onClickContinue() {
                        viewModel.deleteChat(chatDummy, position)
                    }

                    override fun onClickCancel() {}
                })
            }

            override fun onImageClick(chatDummy: ChatItem, position: Int, mainImage: AppCompatImageView) {
                val intent = Intent(this@ChatActivity, ImagePreviewActivity::class.java)
                intent.putExtra("preview_image", BuildConfig.BASE_URL + chatDummy.image)

                val options = ActivityOptionsCompat.makeSceneTransitionAnimation(
                    this@ChatActivity,
                    mainImage,
                    ViewCompat.getTransitionName(mainImage)!!
                )

                ActivityCompat.startActivity(this@ChatActivity, intent, options.toBundle())
            }

            override fun onRelationshipAction(chatDummy: ChatItem, position: Int, action: String) {
                respondToRelationshipCard(chatDummy, position, action)
            }

            override fun onRoomInviteClick(chatDummy: ChatItem, urlOrText: String) {
                joinLiveRoomFromInvite(urlOrText, chatDummy.senderId)
            }
        }
    }

    private fun joinLiveRoomFromInvite(urlOrText: String?, senderId: String?) {
        if (isFinishing || isDestroyed) return

        if (!sessionManager.getIsAudioRoomExit()) {
            val currentUserId = sessionManager.user?.id.orEmpty()
            val backgroundChannel = sessionManager.liveUserForBackground?.liveUserId.orEmpty()
            if (currentUserId.isNotEmpty() && currentUserId != backgroundChannel) {
                PopupBuilder(this).showSimplePopup(
                    getString(R.string.you_are_currently_in_audioroom_please_exit_room_and_watch_live),
                    getString(R.string.dismiss)
                ) {}
                return
            }
        }

        var extractedCode = ""
        var extractedRoomId = ""
        var extractedRoomType = ""
        val hostId = if (!senderId.isNullOrEmpty()) senderId else guestUser?.userId.orEmpty()

        try {
            val parsed = RoomInviteHelper.parseFromText(urlOrText)
            extractedRoomId = parsed.roomId ?: ""
            extractedRoomType = parsed.roomType ?: ""
            extractedCode = parsed.refCode ?: ""
        } catch (e: Exception) {
            Log.e(TAG, "Error parsing invite url/text", e)
        }

        if (customDialogClass != null) {
            customDialogClass.show()
        } else {
            Toast.makeText(this, "Joining room...", Toast.LENGTH_SHORT).show()
        }

        RetrofitBuilder.create()
            .resolveRoomInvite(extractedCode, extractedRoomId, hostId)
            .enqueue(object : Callback<JsonObject> {
                override fun onResponse(call: Call<JsonObject>, response: Response<JsonObject>) {
                    if (customDialogClass?.isShowing == true) {
                        customDialogClass.dismiss()
                    }
                    val body = response.body()
                    if (response.isSuccessful && body != null && body.has("status") && body.get("status").asBoolean) {
                        val isLive = body.has("isLive") && body.get("isLive").asBoolean
                        if (isLive) {
                            val roomType = if (body.has("roomType")) body.get("roomType").asString else ""
                            val isAudio = if (body.has("isAudio")) {
                                body.get("isAudio").asBoolean
                            } else {
                                "voice_room".equals(roomType, ignoreCase = true)
                            }
                            val liveUserData = if (body.has("liveUser") && body.get("liveUser").isJsonObject) {
                                body.getAsJsonObject("liveUser")
                            } else {
                                null
                            }
                            openResolvedLiveRoom(isAudio, liveUserData)
                        } else {
                            val msg = if (body.has("message")) body.get("message").asString else getString(R.string.s_live_has_ended)
                            Toast.makeText(this@ChatActivity, msg, Toast.LENGTH_SHORT).show()
                        }
                    } else if (extractedRoomId.isNotEmpty()) {
                        joinViaSocket(extractedRoomId, extractedRoomType)
                    } else {
                        Toast.makeText(this@ChatActivity, "Unable to join room at this time", Toast.LENGTH_SHORT).show()
                    }
                }

                override fun onFailure(call: Call<JsonObject>, t: Throwable) {
                    if (customDialogClass?.isShowing == true) {
                        customDialogClass.dismiss()
                    }
                    if (extractedRoomId.isNotEmpty()) {
                        joinViaSocket(extractedRoomId, extractedRoomType)
                    } else {
                        Toast.makeText(this@ChatActivity, "Network error. Please try again.", Toast.LENGTH_SHORT).show()
                    }
                }
            })
    }

    private fun openResolvedLiveRoom(isAudio: Boolean, liveUserData: JsonObject?) {
        if (isAudio) {
            val userDummy = if (liveUserData != null) {
                Gson().fromJson(liveUserData.toString(), LiveStreamRoot.LiveUser::class.java)
            } else {
                LiveStreamRoot.LiveUser()
            } ?: LiveStreamRoot.LiveUser()
            startActivity(Intent(this, WatchAudioLiveActivity::class.java).putExtra(Const.DATA, Gson().toJson(userDummy)))
        } else {
            val socketUser = if (liveUserData != null) {
                Gson().fromJson(liveUserData.toString(), PkAudioLiveUserRoot.UsersItem::class.java)
            } else {
                PkAudioLiveUserRoot.UsersItem()
            } ?: PkAudioLiveUserRoot.UsersItem()
            startActivity(
                Intent(this, HostPKLiveActivity::class.java)
                    .putExtra(Const.IS_HOST, false)
                    .putExtra(Const.DATA, Gson().toJson(socketUser))
            )
        }
    }

    private fun joinViaSocket(roomId: String, roomType: String) {
        try {
            val isAudio = "voice_room".equals(roomType, ignoreCase = true) || "audio".equals(roomType, ignoreCase = true)
            val json = JSONObject()
            json.put("liveStreamingId", roomId)
            json.put("type", if (isAudio) "audio" else "other")
            if (sessionManager?.user != null) {
                json.put("joinUserId", sessionManager.user.id)
            }

            val socket = MySocketManager.getInstance().socket ?: return
            socket.emit("singleLiveUser", json)
            socket.once(Const.DUMMY) { args ->
                runOnUiThread {
                    if (args != null && args.isNotEmpty() && args[0] != null) {
                        try {
                            if (isAudio) {
                                val userDummy = Gson().fromJson(args[0].toString(), LiveStreamRoot.LiveUser::class.java)
                                if (userDummy != null) {
                                    startActivity(
                                        Intent(this@ChatActivity, WatchAudioLiveActivity::class.java)
                                            .putExtra(Const.DATA, Gson().toJson(userDummy))
                                    )
                                }
                            } else {
                                val socketUser = Gson().fromJson(args[0].toString(), PkAudioLiveUserRoot.UsersItem::class.java)
                                if (socketUser != null) {
                                    startActivity(
                                        Intent(this@ChatActivity, HostPKLiveActivity::class.java)
                                            .putExtra(Const.IS_HOST, false)
                                            .putExtra(Const.DATA, Gson().toJson(socketUser))
                                    )
                                }
                            }
                        } catch (e: Exception) {
                            Log.e(TAG, "Error handling singleLiveUser response", e)
                        }
                    }
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error emitting singleLiveUser", e)
        }
    }

    private fun respondToRelationshipCard(chatItem: ChatItem?, position: Int, action: String) {
        val meta = chatItem?.relationshipMeta
        val currentUser = sessionManager?.user
        if (meta == null || currentUser == null) {
            Toast.makeText(this, "Relationship request data is missing", Toast.LENGTH_SHORT).show()
            return
        }
        if (meta.requestId.isNullOrBlank()) {
            Toast.makeText(this, "Request id not found", Toast.LENGTH_SHORT).show()
            return
        }

        val eventType = meta.eventType?.trim()?.ifEmpty { null }
            ?: meta.relationType?.trim().orEmpty()
        val apiType = if ("accept".equals(action, ignoreCase = true)) "accept" else "decline"

        customDialogClass?.show()

        if ("host_invite".equals(eventType, ignoreCase = true)) {
            RetrofitBuilder.create()
                .respondHostInvite(meta.requestId, currentUser.id, apiType)
                .enqueue(object : Callback<RestResponse> {
                    override fun onResponse(call: Call<RestResponse>, response: Response<RestResponse>) {
                        applyInviteCardResponse(
                            if (response.isSuccessful) response.body() else null,
                            meta,
                            position,
                            action
                        )
                    }

                    override fun onFailure(call: Call<RestResponse>, t: Throwable) {
                        dismissRelationshipLoader()
                        if (!call.isCanceled) {
                            Toast.makeText(this@ChatActivity, R.string.invitation_update_failed, Toast.LENGTH_SHORT).show()
                        }
                    }
                })
            return
        }

        if ("role_activation".equals(eventType, ignoreCase = true)
            || "agency_invite".equals(eventType, ignoreCase = true)
        ) {
            RetrofitBuilder.create()
                .activateRoleInvite(meta.requestId, currentUser.id, apiType)
                .enqueue(object : Callback<RestResponse> {
                    override fun onResponse(call: Call<RestResponse>, response: Response<RestResponse>) {
                        applyInviteCardResponse(
                            if (response.isSuccessful) response.body() else null,
                            meta,
                            position,
                            action
                        )
                    }

                    override fun onFailure(call: Call<RestResponse>, t: Throwable) {
                        dismissRelationshipLoader()
                        if (!call.isCanceled) {
                            Toast.makeText(this@ChatActivity, R.string.invitation_update_failed, Toast.LENGTH_SHORT).show()
                        }
                    }
                })
            return
        }

        val jsonObject = JsonObject()
        jsonObject.addProperty("userId", currentUser.id)
        jsonObject.addProperty("requestId", meta.requestId)
        jsonObject.addProperty("action", action)
        RetrofitBuilder.create().respondRelationshipInvite(jsonObject)
            .enqueue(object : Callback<com.live.luplive.profile.modelclass.RelationshipRoot> {
                override fun onResponse(
                    call: Call<com.live.luplive.profile.modelclass.RelationshipRoot>,
                    response: Response<com.live.luplive.profile.modelclass.RelationshipRoot>
                ) {
                    dismissRelationshipLoader()
                    val body = if (response.isSuccessful) response.body() else null
                    if (body == null || !body.isStatus) {
                        Toast.makeText(this@ChatActivity, R.string.invitation_update_failed, Toast.LENGTH_SHORT).show()
                        return
                    }
                    val updatedStatus = if ("accept".equals(action, ignoreCase = true)) "accepted" else "rejected"
                    meta.status = updatedStatus
                    meta.setCanRespond(false)
                    viewModel.chatAdapter?.syncRelationshipCardState(meta.requestId, updatedStatus, false)
                    viewModel.chatAdapter?.notifySingleItemChanged(position)
                    viewModel.getOldChat(false)
                }

                override fun onFailure(
                    call: Call<com.live.luplive.profile.modelclass.RelationshipRoot>,
                    t: Throwable
                ) {
                    dismissRelationshipLoader()
                    if (!call.isCanceled) {
                        Toast.makeText(this@ChatActivity, R.string.invitation_update_failed, Toast.LENGTH_SHORT).show()
                    }
                }
            })
    }

    private fun applyInviteCardResponse(
        result: RestResponse?,
        meta: ChatItem.RelationshipMeta,
        position: Int,
        action: String
    ) {
        dismissRelationshipLoader()
        if (result == null) {
            Toast.makeText(this, R.string.invitation_update_failed, Toast.LENGTH_SHORT).show()
            return
        }
        Toast.makeText(this, result.message ?: "Request updated", Toast.LENGTH_SHORT).show()
        if (!result.isStatus) return

        val updatedStatus = if ("accept".equals(action, ignoreCase = true)) "accepted" else "rejected"
        meta.status = updatedStatus
        meta.setCanRespond(false)
        viewModel.chatAdapter?.syncRelationshipCardState(meta.requestId, updatedStatus, false)
        viewModel.chatAdapter?.notifySingleItemChanged(position)
        viewModel.getOldChat(false)
    }

    private fun dismissRelationshipLoader() {
        customDialogClass?.dismiss()
    }

    fun onClickVideoCall(view: View) {
        if (sessionManager.isUserBackgroundLive) {
            PopupBuilder(this@ChatActivity).showSimplePopup(
                getString(R.string.you_are_currently_in_audioroom_please_exit_room_and_make_call),
                getString(R.string.dismiss),
                object : PopupBuilder.OnPopupClickListener {
                    override fun onClickContinue() {}
                }
            )
            return
        }

        val callUser = resolveCallUser()
        if (callUser == null || callUser.userId.isNullOrBlank()) {
            Toast.makeText(this, R.string.error_user_not_found, Toast.LENGTH_SHORT).show()
            return
        }

        val isFakeUser = callUser.isFake || chatUserItem?.isFake == true
        if (!isFakeUser) {
            val callCharge = sessionManager.setting?.callCharge ?: 0.0
            val diamonds = sessionManager.user?.diamond ?: 0.0
            if (diamonds < callCharge) {
                Toast.makeText(this, R.string.insufficient_coins, Toast.LENGTH_SHORT).show()
                return
            }
        }

        requestPermissionIfNeeded(
            listOf(Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO)
        ) { allGranted, _, _ ->
            if (!allGranted) {
                Toast.makeText(
                    this,
                    getString(R.string.need_permissions) + " " + Manifest.permission.RECORD_AUDIO + " / " + Manifest.permission.CAMERA,
                    Toast.LENGTH_SHORT
                ).show()
                return@requestPermissionIfNeeded
            }
            startVideoCall(callUser, isFakeUser)
        }
    }

    private fun resolveCallUser(): GuestProfileRoot.User? {
        val loaded = guestUser
        if (loaded != null) {
            if (loaded.userId.isNullOrBlank() && !loaded.id.isNullOrBlank()) {
                loaded.userId = loaded.id
            }
            if (!loaded.userId.isNullOrBlank()) {
                return loaded
            }
        }

        val chat = chatUserItem ?: return null
        if (chat.userId.isNullOrBlank()) return null

        return GuestProfileRoot.User().apply {
            userId = chat.userId
            id = chat.userId
            name = chat.name
            image = chat.image
            avatarFrameImage = chat.avatarFrameImage
        }
    }

    private fun startVideoCall(callUser: GuestProfileRoot.User, isFakeUser: Boolean) {
        val intent = if (isFakeUser) {
            Intent(this, FakeCallRequestActivity::class.java)
                .putExtra(Const.IS_FROM_RANDOM, true)
                .putExtra(Const.USER, Gson().toJson(callUser))
        } else {
            Intent(this, CallRequestActivity::class.java)
                .putExtra(Const.USER, Gson().toJson(callUser))
                .putExtra("type", "video")
        }
        startActivity(intent)
    }

    fun onClickReport(view: View) {
        if (guestUser != null) {
            BottomSheetReportOption(this, object : BottomSheetReportOption.OnReportedListener {
                override fun onReported() {
                    val otherId = guestUser?.userId ?: ""
                    BottomSheetReport(this@ChatActivity, otherId, object : BottomSheetReport.OnReportedListener {
                        override fun onReported() {
                            val layout = LayoutInflater.from(this@ChatActivity).inflate(R.layout.toast_layout, null)
                            val toast = Toast(this@ChatActivity)
                            toast.duration = Toast.LENGTH_LONG
                            toast.view = layout
                            toast.show()
                        }
                    })
                }

                override fun onBlocked() {
                    userApiCall.blockUnblock(guestUser?.userId, object : UserApiCall.OnBlockUnblockListener {
                        override fun onBlockSuccess() {
                            finish()
                        }

                        override fun onUnblockSuccess() {}
                    })
                }
            })
        }
    }

    override fun onClickBack(view: View) {
        onBackPressed()
    }

    private fun choosePhoto() {
        pickImageLauncher.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
    }

    override fun startCropActivity(uri: Uri) {
        val destinationFileName = SAMPLE_CROPPED_IMAGE_NAME + ".jpg"
        val uCrop = UCrop.of(uri, Uri.fromFile(File(cacheDir, destinationFileName)))
        uCrop.withAspectRatio(1f, 1f)
        val options = UCrop.Options()
        options.setCompressionFormat(Bitmap.CompressFormat.JPEG)
        options.setCompressionQuality(80)
        options.setToolbarColor(ContextCompat.getColor(this, R.color.chat_purple_theme))
        options.setStatusBarColor(ContextCompat.getColor(this, R.color.chat_purple_theme))
        options.setActiveControlsWidgetColor(ContextCompat.getColor(this, R.color.chat_purple_theme))
        uCrop.withOptions(options)
        cropImageLauncher.launch(uCrop.getIntent(this))
    }

    override fun getRealPathFromURI(contentUri: Uri): String? {
        val proj = arrayOf(MediaStore.Images.Media.DATA)
        val cursor = contentResolver.query(contentUri, proj, null, null, null) ?: return null
        val columnIndex = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATA)
        cursor.moveToFirst()
        val path = cursor.getString(columnIndex)
        cursor.close()
        return path
    }

    private fun showAndUploadImage(resultUri: Uri) {
        binding.lytImage.visibility = VISIBLE
        binding.imageview.setImageURI(resultUri)
        binding.pdImage.visibility = VISIBLE

        picturePath?.let { path ->
            val file = File(path)
            val requestFile = file.asRequestBody("image/*".toMediaTypeOrNull())
            val body = MultipartBody.Part.createFormData("image", file.name, requestFile)

            val map = HashMap<String, RequestBody>()
            map["messageType"] = "image".toRequestBody("text/plain".toMediaTypeOrNull())
            map["topic"] = (viewModel.chatTopic ?: "").toRequestBody("text/plain".toMediaTypeOrNull())
            map["senderId"] = sessionManager.user.id.toRequestBody("text/plain".toMediaTypeOrNull())

            val call = RetrofitBuilder.create().uploadChatImage(map, body)
            call.enqueue(object : Callback<UploadImageRoot> {
                override fun onResponse(call: Call<UploadImageRoot>, response: Response<UploadImageRoot>) {
                    binding.pdImage.visibility = GONE
                    binding.lytImage.visibility = GONE

                    if (response.isSuccessful && response.body() != null) {
                        val root = response.body()!!
                        if (root.isStatus && root.chat?.image != null) {
                            try {
                                val jsonObject = JSONObject()
                                jsonObject.put("senderId", sessionManager.user.id)
                                jsonObject.put("messageType", "image")
                                jsonObject.put("topic", viewModel.chatTopic)
                                jsonObject.put("image", root.chat.image)

                                MySocketManager.getInstance().socket.emit(Const.EVENT_CHAT, jsonObject)
                            } catch (e: JSONException) {
                                e.printStackTrace()
                            }
                        } else {
                            Toast.makeText(this@ChatActivity, "Failed to upload image", Toast.LENGTH_SHORT).show()
                        }
                    }
                }

                override fun onFailure(call: Call<UploadImageRoot>, t: Throwable) {
                    binding.pdImage.visibility = GONE
                    binding.lytImage.visibility = GONE
                    Toast.makeText(this@ChatActivity, "Upload Error: " + t.localizedMessage, Toast.LENGTH_SHORT).show()
                }
            })
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        isOPEN = false
        MySocketManager.getInstance().removeChatHandler(chatHandler)
    }
}
