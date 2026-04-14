package com.live.luplive.live.adapter;

import android.content.Context;
import android.graphics.Bitmap;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;


import com.live.luplive.R;
import com.live.luplive.utils.VideoFilter;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

import jp.co.cyberagent.android.gpuimage.GPUImage;
import jp.co.cyberagent.android.gpuimage.filter.GPUImageBrightnessFilter;
import jp.co.cyberagent.android.gpuimage.filter.GPUImageColorInvertFilter;
import jp.co.cyberagent.android.gpuimage.filter.GPUImageExposureFilter;
import jp.co.cyberagent.android.gpuimage.filter.GPUImageFilter;
import jp.co.cyberagent.android.gpuimage.filter.GPUImageGammaFilter;
import jp.co.cyberagent.android.gpuimage.filter.GPUImageGrayscaleFilter;
import jp.co.cyberagent.android.gpuimage.filter.GPUImageHazeFilter;
import jp.co.cyberagent.android.gpuimage.filter.GPUImageMonochromeFilter;
import jp.co.cyberagent.android.gpuimage.filter.GPUImagePixelationFilter;
import jp.co.cyberagent.android.gpuimage.filter.GPUImagePosterizeFilter;
import jp.co.cyberagent.android.gpuimage.filter.GPUImageSepiaToneFilter;
import jp.co.cyberagent.android.gpuimage.filter.GPUImageSharpenFilter;
import jp.co.cyberagent.android.gpuimage.filter.GPUImageSolarizeFilter;
import jp.co.cyberagent.android.gpuimage.filter.GPUImageVignetteFilter;

public class FilterAdapter extends ListAdapter<VideoFilter, FilterAdapter.FilterViewHolder> {

    private final Context mContext;
    private OnFilterSelectListener mListener;
    private final Map<VideoFilter, Bitmap> filteredThumbnails = new HashMap<>();
    private VideoFilter selectedFilter = null;


    public FilterAdapter(Context context, Bitmap thumbnail) {
        super(new VideoFilterDiffCallback());
        mContext = context;
        for (VideoFilter filter : VideoFilter.values()) {
            GPUImage gpuImage = new GPUImage(context);
            gpuImage.setImage(thumbnail);
            gpuImage.setFilter(createGPUFilter(filter));
            Bitmap filteredBitmap = gpuImage.getBitmapWithFilterApplied();
            filteredThumbnails.put(filter, filteredBitmap);
        }
        submitList(java.util.Arrays.asList(VideoFilter.values()));
    }

    @NonNull
    @Override
    public FilterViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(mContext)
                .inflate(R.layout.item_filter, parent, false);
        FilterViewHolder holder = new FilterViewHolder(view);
        holder.setIsRecyclable(false);
        return holder;
    }

    @Override
    public void onBindViewHolder(@NonNull FilterViewHolder holder, int position) {
        final VideoFilter filter = getItem(position);
        holder.image.setImageBitmap(filteredThumbnails.get(filter));

        String name = filter.name().toLowerCase(Locale.US);
        holder.name.setText(Character.toUpperCase(name.charAt(0)) + name.substring(1));

        if (filter == selectedFilter) {
            holder.name.setTextColor(ContextCompat.getColor(mContext, R.color.pink));
        } else {
            holder.name.setTextColor(ContextCompat.getColor(mContext, R.color.textColor));
        }

        holder.itemView.setOnClickListener(view -> {
            if (mListener != null) {
                selectedFilter = filter;
                notifyDataSetChanged();
                mListener.onSelectFilter(filter);
            }
        });
    }

    private GPUImageFilter createGPUFilter(VideoFilter filter) {
        switch (filter) {
            case BRIGHTNESS:
                GPUImageBrightnessFilter brightnessFilter = new GPUImageBrightnessFilter();
                brightnessFilter.setBrightness(0.2f);
                return brightnessFilter;
            case EXPOSURE:
                return new GPUImageExposureFilter();
            case GAMMA:
                GPUImageGammaFilter gammaFilter = new GPUImageGammaFilter();
                gammaFilter.setGamma(2f);
                return gammaFilter;
            case GRAYSCALE:
                return new GPUImageGrayscaleFilter();
            case HAZE:
                GPUImageHazeFilter hazeFilter = new GPUImageHazeFilter();
                hazeFilter.setSlope(-0.5f);
                return hazeFilter;
            case INVERT:
                return new GPUImageColorInvertFilter();
            case MONOCHROME:
                return new GPUImageMonochromeFilter();
            case PIXELATED:
                GPUImagePixelationFilter pixelFilter = new GPUImagePixelationFilter();
                pixelFilter.setPixel(5f);
                return pixelFilter;
            case POSTERIZE:
                return new GPUImagePosterizeFilter();
            case SEPIA:
                return new GPUImageSepiaToneFilter();
            case SHARP:
                GPUImageSharpenFilter sharpFilter = new GPUImageSharpenFilter();
                sharpFilter.setSharpness(1f);
                return sharpFilter;
            case SOLARIZE:
                return new GPUImageSolarizeFilter();
            case VIGNETTE:
                return new GPUImageVignetteFilter();
            default:
                return new GPUImageFilter(); // No-op
        }
    }


    public void setListener(OnFilterSelectListener listener) {
        mListener = listener;
    }

    public interface OnFilterSelectListener {
        void onSelectFilter(VideoFilter filter);
    }

    static class FilterViewHolder extends RecyclerView.ViewHolder {
        public ImageView image;
        public TextView name;

        public FilterViewHolder(@NonNull View root) {
            super(root);
            image = root.findViewById(R.id.image);
            name = root.findViewById(R.id.name);
        }
    }


    public static class VideoFilterDiffCallback extends DiffUtil.ItemCallback<VideoFilter> {
        @Override
        public boolean areItemsTheSame(@NonNull VideoFilter oldItem, @NonNull VideoFilter newItem) {
            // For enums, can just compare by equality
            return oldItem == newItem;
        }

        @Override
        public boolean areContentsTheSame(@NonNull VideoFilter oldItem, @NonNull VideoFilter newItem) {
            // Enum doesn't change contents
            return oldItem == newItem;
        }
    }
}

