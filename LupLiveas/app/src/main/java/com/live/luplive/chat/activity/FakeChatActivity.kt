package com.live.luplive.chat.activity

import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.text.Editable
import android.text.TextWatcher
import androidx.appcompat.widget.AppCompatImageView
import com.live.luplive.retrofit.UserApiCall
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.Gravity
import android.view.LayoutInflater
import android.view.View
import android.view.View.GONE
import android.view.View.VISIBLE
import android.widget.Toast
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.annotation.NonNull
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
import androidx.recyclerview.widget.RecyclerView
import com.bumptech.glide.Glide
import com.google.gson.Gson
import com.live.luplive.BuildConfig
import com.live.luplive.R
import com.live.luplive.RayziUtils
import com.live.luplive.SessionManager
import com.live.luplive.activity.BaseActivity
import com.live.luplive.bottomsheets.BottomSheetReport
import com.live.luplive.bottomsheets.BottomSheetReportOption
import com.live.luplive.chat.modelclass.ChatRootFake
import com.live.luplive.chat.modelclass.ChatSuggestion
import com.live.luplive.chat.modelclass.ChatUserListRoot
import com.live.luplive.chat.viewmodel.adapter.ChatSuggestionAdapter
import com.live.luplive.chat.viewmodel.adapter.FakeChatAdapter
import com.live.luplive.databinding.ActivityFakeChatBinding
import com.live.luplive.guestuser.activity.GuestActivity
import com.live.luplive.live.fragment.EmojiBottomSheetFragment
import com.live.luplive.live.model.GiftRoot
import com.live.luplive.live.viewModel.EmojiSheetViewModel
import com.live.luplive.modelclass.UserRoot
import com.live.luplive.retrofit.Const
import com.live.luplive.retrofit.RetrofitBuilder
import com.live.luplive.utils.SvgaCacheManager
import com.live.luplive.viewModel.ViewModelFactory
import com.opensource.svgaplayer.SVGADrawable
import com.opensource.svgaplayer.SVGAParser
import com.opensource.svgaplayer.SVGAVideoEntity
import com.yalantis.ucrop.UCrop
import java.io.File
import java.net.URL
import java.util.ArrayList
import java.util.Locale
import java.util.Random
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

class FakeChatActivity : BaseActivity() {

    private lateinit var binding: ActivityFakeChatBinding
    private val chatAdapter = FakeChatAdapter()
    private lateinit var sessionManager: SessionManager
    private var chatUser: ChatUserListRoot.ChatUserItem? = null
    private var selectedImage: Uri? = null
    private lateinit var pickImageLauncher: ActivityResultLauncher<PickVisualMediaRequest>
    private lateinit var cropImageLauncher: ActivityResultLauncher<Intent>
    private var giftViewModel: EmojiSheetViewModel? = null
    private var emojiBottomsheetFragment: EmojiBottomSheetFragment? = null
    private var lm: LinearLayoutManager? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = DataBindingUtil.setContentView(this, R.layout.activity_fake_chat)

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

        pickImageLauncher = registerForActivityResult(
            ActivityResultContracts.PickVisualMedia()
        ) { uri ->
            if (uri != null) {
                selectedImage = uri
                startCropActivity(uri)
            } else {
                Log.i(TAG, "onCreate: No image selected")
            }
        }

        cropImageLauncher = registerForActivityResult(
            ActivityResultContracts.StartActivityForResult()
        ) { result ->
            if (result.resultCode == RESULT_OK && result.data != null) {
                handleCropResult(result.data!!)
            } else if (result.resultCode == UCrop.RESULT_ERROR) {
                handleCropError(result.data!!)
            }
        }

        initUserFromIntent()
        setupChatUI()
        setupListeners()
        loadChatSuggestions()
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
                    binding.rvChatSuggestions.layoutManager = LinearLayoutManager(
                        this@FakeChatActivity,
                        LinearLayoutManager.HORIZONTAL,
                        false
                    )
                }
            }

            override fun onFailure() {
                Log.e("ChatActivity", "Failed to load chat suggestions")
            }
        })
    }

    private fun initUserFromIntent() {
        val userStr = intent.getStringExtra(Const.CHATROOM)
        if (userStr != null && userStr.isNotEmpty()) {
            Log.d(TAG, "initUserFromIntent: ---> $userStr")
            chatUser = Gson().fromJson(userStr, ChatUserListRoot.ChatUserItem::class.java)
        } else {
            Toast.makeText(this, "Invalid chat user", Toast.LENGTH_SHORT).show()
            finish()
        }
    }

    private fun isNearBottom(): Boolean {
        val range = binding.rvChat.computeVerticalScrollRange()
        val extent = binding.rvChat.computeVerticalScrollExtent()
        val offset = binding.rvChat.computeVerticalScrollOffset()
        val pxThreshold = (72 * resources.displayMetrics.density).toInt()
        return (range - (extent + offset)) < pxThreshold
    }

    private fun scrollToBottom(smooth: Boolean) {
        val last = Math.max(chatAdapter.itemCount - 1, 0)
        if (smooth) {
            binding.rvChat.smoothScrollToPosition(last)
        } else {
            binding.rvChat.scrollToPosition(last)
        }
    }

    private fun appendMessage(msg: ChatRootFake, forceScroll: Boolean) {
        val wasNearBottom = isNearBottom()
        chatAdapter.addSingleMessage(msg) {
            if (forceScroll || wasNearBottom) {
                binding.rvChat.post { scrollToBottom(false) }
            }
        }
    }

    private fun setupChatUI() {
        binding.imgUser.setUserImage(chatUser?.image ?: "", "", 10)
        binding.tvUserName.text = chatUser?.name ?: ""
        lm = LinearLayoutManager(this, LinearLayoutManager.VERTICAL, false)
        lm?.stackFromEnd = true
        binding.rvChat.layoutManager = lm
        binding.rvChat.adapter = chatAdapter

        chatAdapter.setOnClickListener(object : FakeChatAdapter.OnClickListener {
            override fun onImageClick(position: Int, imageUrl: String?, mainImage: AppCompatImageView) {
                if (imageUrl == null) return
                val intent = Intent(this@FakeChatActivity, ImagePreviewActivity::class.java)
                intent.putExtra("preview_image", imageUrl)
                val tn = ViewCompat.getTransitionName(mainImage)
                intent.putExtra("transition_name", tn)

                val options = ActivityOptionsCompat.makeSceneTransitionAnimation(
                    this@FakeChatActivity,
                    mainImage,
                    tn ?: ""
                )
                ActivityCompat.startActivity(this@FakeChatActivity, intent, options.toBundle())
            }
        })

        chatAdapter.submitList(ArrayList(generateFakeChatData())) {
            binding.rvChat.post {
                binding.rvChat.postDelayed({ scrollToBottom(false) }, 16)
            }
        }
    }

    private fun setupListeners() {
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

            val totalCoin = giftItem.coin * giftItem.count.toDouble()
            if (sessionManager.user.diamond < totalCoin) {
                Toast.makeText(
                    this@FakeChatActivity,
                    getString(R.string.you_not_have_enough_diamonds_to_send_gift),
                    Toast.LENGTH_SHORT
                ).show()
                return@observe
            }

            sendGiftFakeHost(giftItem)

            val list = sessionManager.getGiftsList(giftItem.category)
            var full: GiftRoot.GiftItem? = null
            if (list != null) {
                for (it in list) {
                    if (giftItem.id == it.id) {
                        full = it
                        break
                    }
                }
            }
            if (full == null) return@observe

            var animAbs = BuildConfig.BASE_URL + full.image
            playSvga(animAbs)

            val thumbAbs = BuildConfig.BASE_URL +
                    if (full.type == 2 && !full.svgaImage.isNullOrEmpty()) {
                        full.svgaImage
                    } else {
                        full.image
                    }

            if (full.type == 2) {
                animAbs = BuildConfig.BASE_URL + full.image
                playSvga(animAbs)
            } else {
                Glide.with(this@FakeChatActivity).load(animAbs).into(binding.imgGift)
                Glide.with(this@FakeChatActivity).load(RayziUtils.getImageFromNumber(giftItem.count)).into(binding.imgGiftCount)
                binding.tvGiftUserName.text = sessionManager.user.name + getString(R.string.sent_a_gift)
                binding.lytGift.visibility = VISIBLE
                binding.tvGiftUserName.visibility = VISIBLE
                Handler(Looper.getMainLooper()).postDelayed({
                    binding.lytGift.visibility = GONE
                    binding.tvGiftUserName.visibility = GONE
                    binding.tvGiftUserName.text = ""
                    binding.imgGift.setImageDrawable(null)
                    binding.imgGiftCount.setImageDrawable(null)
                }, 4000)
            }

            appendMessage(
                ChatRootFake(
                    1,
                    "gift_abs:$thumbAbs",
                    sessionManager.user.image,
                    sessionManager.user.avatarFrameImage
                ),
                true
            )
            emojiBottomsheetFragment?.dismiss()
        }

        binding.etChat.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                val hasText = !s.toString().trim().isEmpty()
                binding.tvSend.setImageResource(
                    if (hasText) R.drawable.ic_send_white else R.drawable.ic_microphone_white
                )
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

            appendMessage(
                ChatRootFake(
                    1,
                    message,
                    sessionManager.user.image,
                    sessionManager.user.avatarFrameImage
                ),
                false
            )
        }
    }

    private fun sendGiftFakeHost(selectedGift: GiftRoot.GiftItem) {
        val call = RetrofitBuilder.create().sendGiftFakeHost(
            sessionManager.user.id,
            selectedGift.coin,
            "",
            Const.CHAT_GIFT
        )
        call.enqueue(object : Callback<UserRoot> {
            override fun onResponse(call: Call<UserRoot>, response: Response<UserRoot>) {
                if (response.code() == 200) {
                    if (response.body() != null && response.body()!!.isStatus && response.body()!!.user != null) {
                        sessionManager.saveUser(response.body()!!.user)
                    }
                }
            }

            override fun onFailure(call: Call<UserRoot>, t: Throwable) {
                t.printStackTrace()
            }
        })
    }

    fun onClickCamera(view: View) {
        choosePhoto()
    }

    private fun choosePhoto() {
        val request = PickVisualMediaRequest.Builder()
            .setMediaType(ActivityResultContracts.PickVisualMedia.ImageOnly)
            .build()
        pickImageLauncher.launch(request)
    }

    override fun startCropActivity(@NonNull sourceUri: Uri) {
        val destinationUri = Uri.fromFile(File(cacheDir, "cropped_image_" + System.currentTimeMillis() + ".png"))
        val options = UCrop.Options()
        options.setCompressionFormat(Bitmap.CompressFormat.PNG)
        options.setToolbarColor(ContextCompat.getColor(this, R.color.lightBlack))
        options.setToolbarWidgetColor(ContextCompat.getColor(this, R.color.white))
        options.setActiveControlsWidgetColor(ContextCompat.getColor(this, R.color.pink))

        val cropIntent = UCrop.of(sourceUri, destinationUri)
            .withOptions(options)
            .getIntent(this)

        cropImageLauncher.launch(cropIntent)
    }

    private fun handleCropResult(@NonNull result: Intent) {
        val resultUri = UCrop.getOutput(result)
        if (resultUri != null) {
            selectedImage = resultUri
            Glide.with(this).load(selectedImage).into(binding.imageview)

            appendMessage(
                ChatRootFake(
                    1,
                    "image_abs:$resultUri",
                    sessionManager.user.image,
                    sessionManager.user.avatarFrameImage
                ),
                true
            )
        } else {
            Toast.makeText(this, R.string.toast_cannot_retrieve_cropped_image, Toast.LENGTH_SHORT).show()
        }
    }

    private fun handleCropError(@NonNull result: Intent) {
        val error = UCrop.getError(result)
        Toast.makeText(this, error?.message ?: getString(R.string.toast_unexpected_error), Toast.LENGTH_LONG).show()
    }

    fun onClickVideoCall(view: View) {
        val intent = Intent(this, FakeCallRequestActivity::class.java)
        intent.putExtra(Const.CHATROOM, Gson().toJson(chatUser))
        startActivity(intent)
    }

    fun onClickUser(view: View) {
        if (chatUser != null) {
            val intent = Intent(this, GuestActivity::class.java)
            intent.putExtra(Const.USER_STR, Gson().toJson(chatUser))
            intent.putExtra(Const.USERID, chatUser!!.userId)
            startActivity(intent)
        }
    }

    fun onClickReport(view: View) {
        if (chatUser == null) return
        BottomSheetReportOption(this, object : BottomSheetReportOption.OnReportedListener {
            override fun onReported() {
                BottomSheetReport(this@FakeChatActivity, chatUser!!.userId) {
                    val toastView = LayoutInflater.from(this@FakeChatActivity)
                        .inflate(R.layout.toast_layout, findViewById(R.id.layout_custom_toast))
                    val toast = Toast(applicationContext)
                    toast.setGravity(Gravity.CENTER_VERTICAL, 0, 0)
                    toast.duration = Toast.LENGTH_LONG
                    toast.view = toastView
                    toast.show()
                }
            }

            override fun onBlocked() {
                finish()
            }
        })
    }

    override fun onBackPressed() {
        super.onBackPressed()
    }

    private fun generateFakeChatData(): List<ChatRootFake> {
        val senderMessages = resources.getStringArray(R.array.fake_chat_sender)
        val receiverMessages = resources.getStringArray(R.array.fake_chat_receiver)
        val random = Random()

        val fakeMessages = ArrayList<ChatRootFake>()
        for (i in 0..49) {
            val msg = if (i % 2 == 0) {
                senderMessages[random.nextInt(senderMessages.size)]
            } else {
                receiverMessages[random.nextInt(receiverMessages.size)]
            }

            fakeMessages.add(
                ChatRootFake(
                    if (i % 2 == 0) 1 else 2,
                    msg,
                    if (i % 2 == 0) sessionManager.user.image else chatUser?.image ?: "",
                    sessionManager.user.avatarFrameImage
                )
            )
        }
        return fakeMessages
    }

    private fun playSvga(@NonNull svgaAbsUrl: String) {
        if (svgaAbsUrl.trim { it <= ' ' }.isEmpty()) return

        binding.svgaImage.clear()
        binding.svgaImage.loops = 1
        binding.svgaImage.visibility = VISIBLE
        binding.svgaImage.bringToFront()
        binding.svgaImage.elevation = 20f

        SvgaCacheManager.decodeSvgaFromCache(this, svgaAbsUrl, object : SVGAParser.ParseCompletion {
            override fun onComplete(@NonNull video: SVGAVideoEntity) {
                Log.d(TAG, "SVGA loaded from cache: $svgaAbsUrl")
                startSvga(video)
            }

            override fun onError() {
                val parser = SVGAParser(this@FakeChatActivity)
                try {
                    parser.decodeFromURL(URL(svgaAbsUrl), object : SVGAParser.ParseCompletion {
                        override fun onComplete(@NonNull video: SVGAVideoEntity) {
                            Log.d(TAG, "SVGA loaded from network: $svgaAbsUrl")
                            startSvga(video)
                        }

                        override fun onError() {
                            Log.e(TAG, "SVGA decode error (network): $svgaAbsUrl")
                            binding.svgaImage.visibility = GONE
                        }
                    }, null)
                } catch (e: Exception) {
                    Log.e(TAG, "SVGA URL error", e)
                    binding.svgaImage.visibility = GONE
                }
            }
        })
    }

    private fun startSvga(@NonNull video: SVGAVideoEntity) {
        binding.svgaImage.setImageDrawable(SVGADrawable(video))
        binding.svgaImage.startAnimation()
        val dur = video.frames * 1000L / 15
        Handler(Looper.getMainLooper()).postDelayed({
            binding.svgaImage.stopAnimation()
            binding.svgaImage.clear()
            binding.svgaImage.visibility = GONE
        }, Math.max(dur, 1500L))
    }

    companion object {
        const val TAG = "FakeChatActivity"
    }
}
